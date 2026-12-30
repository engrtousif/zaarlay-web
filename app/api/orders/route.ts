import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

class CheckoutError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export async function POST(request: NextRequest) {
  const customer = await getCustomerSession();
  if (!customer) return NextResponse.json({ error: "Please sign in to place your order." }, { status: 401 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid checkout details." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({
      error: "Some checkout details need attention.",
      fields: parsed.error.flatten().fieldErrors,
    }, { status: 400 });
  }

  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    quantities.set(item.variantSku, (quantities.get(item.variantSku) ?? 0) + item.quantity);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const orderSetting = await tx.storeSetting.findUnique({ where: { key: "store_orders_enabled" } });
      if (orderSetting && orderSetting.value !== "1") {
        throw new CheckoutError("Online ordering is not enabled yet. Please check back soon.", 503);
      }

      const variants = await tx.productVariant.findMany({
        where: {
          sku: { in: [...quantities.keys()] },
          isActive: true,
          product: { isActive: true, category: { isActive: true } },
        },
        include: { product: true },
      });

      if (variants.length !== quantities.size) {
        throw new CheckoutError("One or more selected items are no longer available.", 409);
      }

      const settings = await tx.storeSetting.findMany({
        where: { key: { in: ["shipping_fee_pkr", "free_shipping_threshold_pkr"] } },
      });
      const settingMap = new Map(settings.map((setting) => [setting.key, Number(setting.value)]));
      const shippingRate = Number.isSafeInteger(settingMap.get("shipping_fee_pkr")) ? settingMap.get("shipping_fee_pkr")! : 250;
      const freeThreshold = Number.isSafeInteger(settingMap.get("free_shipping_threshold_pkr")) ? settingMap.get("free_shipping_threshold_pkr")! : 3500;

      let subtotal = 0;
      const orderItems = variants.map((variant) => {
        const quantity = quantities.get(variant.sku)!;
        if (variant.stockQuantity < quantity) {
          throw new CheckoutError(`Insufficient stock for ${variant.product.name}.`, 409);
        }
        const unitPrice = variant.priceOverride ?? variant.product.price;
        subtotal += unitPrice * quantity;
        return {
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          unitPrice,
          quantity,
          lineTotal: unitPrice * quantity,
        };
      });

      if (!Number.isSafeInteger(subtotal) || subtotal < 1) {
        throw new CheckoutError("The order total could not be calculated.", 400);
      }

      const shippingFee = subtotal >= freeThreshold ? 0 : shippingRate;
      const orderNumber = `VL-${Date.now().toString(36).toUpperCase()}-${randomInt(1000, 10000)}`;

      for (const [variantSku, quantity] of quantities) {
        const changed = await tx.productVariant.updateMany({
          where: { sku: variantSku, isActive: true, stockQuantity: { gte: quantity } },
          data: { stockQuantity: { decrement: quantity } },
        });
        if (changed.count !== 1) {
          throw new CheckoutError("Stock changed while placing your order. Please review your bag.", 409);
        }
        await tx.inventoryMovement.create({
          data: {
            variantId: variants.find((variant) => variant.sku === variantSku)!.id,
            type: "SALE",
            quantity: -quantity,
            reference: orderNumber,
            note: "Stock deducted when customer order was placed.",
          },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: customer.id,
          paymentMethod: parsed.data.paymentMethod,
          paymentStatus: parsed.data.paymentMethod === "BANK_TRANSFER" ? "AWAITING_VERIFICATION" : "PENDING",
          subtotal,
          shippingFee,
          total: subtotal + shippingFee,
          customerName: parsed.data.customerName,
          customerPhone: parsed.data.customerPhone,
          customerEmail: parsed.data.customerEmail || null,
          shippingAddress: parsed.data.shippingAddress,
          city: parsed.data.city,
          province: parsed.data.province,
          postalCode: parsed.data.postalCode || null,
          customerNotes: parsed.data.customerNotes || null,
          items: { create: orderItems },
          statusHistory: { create: { to: "PENDING", note: "Order placed by customer." } },
        },
        select: { orderNumber: true, total: true, status: true, createdAt: true },
      });

      return order;
    }, { maxWait: 10000, timeout: 15000 });

    return NextResponse.json({
      message: "Your order has been received.",
      order: result,
      currency: "PKR",
    }, { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "We could not place your order right now. Please try again." }, { status: 503 });
  }
}
