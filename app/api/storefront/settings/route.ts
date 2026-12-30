import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.storeSetting.findMany({
      where: { key: { in: ["shipping_fee_pkr", "free_shipping_threshold_pkr", "store_orders_enabled"] } },
    });
    const values = new Map(rows.map((row) => [row.key, row.value]));
    const shippingFee = Number(values.get("shipping_fee_pkr") ?? 250);
    const freeShippingThreshold = Number(values.get("free_shipping_threshold_pkr") ?? 3500);
    return NextResponse.json({
      shippingFee: Number.isSafeInteger(shippingFee) && shippingFee >= 0 ? shippingFee : 250,
      freeShippingThreshold: Number.isSafeInteger(freeShippingThreshold) && freeShippingThreshold >= 0 ? freeShippingThreshold : 3500,
      ordersEnabled: values.has("store_orders_enabled") ? values.get("store_orders_enabled") === "1" : true,
    });
  } catch {
    return NextResponse.json({ shippingFee: 250, freeShippingThreshold: 3500, ordersEnabled: false });
  }
}
