import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { orderStatusSchema } from "@/lib/validators";
import type { OrderStatus } from "@prisma/client";

export const runtime = "nodejs";

const transitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURN_REQUESTED"],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  RETURN_REQUESTED: ["RETURNED"],
  RETURNED: [],
};

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid update request." }, { status: 400 });
  }
  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid order update." }, { status: 400 });

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new Error("ORDER_NOT_FOUND");
      if (!transitions[order.status].includes(parsed.data.status)) throw new Error("INVALID_TRANSITION");

      if (parsed.data.status === "CANCELLED" || parsed.data.status === "RETURNED") {
        for (const item of order.items) {
          if (!item.variantId) continue;
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQuantity: { increment: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              variantId: item.variantId,
              type: parsed.data.status === "RETURNED" ? "RETURN" : "ADJUSTMENT",
              quantity: item.quantity,
              reference: order.orderNumber,
              note: parsed.data.note || (parsed.data.status === "RETURNED" ? "Returned order restocked." : "Cancelled order restocked."),
            },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          status: parsed.data.status,
          ...(parsed.data.courierName !== undefined ? { courierName: parsed.data.courierName || null } : {}),
          ...(parsed.data.trackingNumber !== undefined ? { trackingNumber: parsed.data.trackingNumber || null } : {}),
          ...(parsed.data.note ? { adminNotes: parsed.data.note } : {}),
          statusHistory: {
            create: {
              from: order.status,
              to: parsed.data.status,
              note: parsed.data.note || null,
              changedBy: admin.id,
            },
          },
        },
        include: { items: true, statusHistory: { orderBy: { createdAt: "asc" } } },
      });
    }, { maxWait: 10000, timeout: 15000 });

    return NextResponse.json({ order: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "ORDER_NOT_FOUND") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (error instanceof Error && error.message === "INVALID_TRANSITION") {
      return NextResponse.json({ error: "That order status change is not allowed." }, { status: 409 });
    }
    return NextResponse.json({ error: "Order could not be updated." }, { status: 503 });
  }
}
