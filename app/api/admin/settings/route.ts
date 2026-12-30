import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { storeSettingsSchema } from "@/lib/validators";

export const runtime = "nodejs";

const DEFAULTS = { shippingFee: 250, freeShippingThreshold: 3500 };

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const rows = await prisma.storeSetting.findMany({
      where: { key: { in: ["shipping_fee_pkr", "free_shipping_threshold_pkr", "store_orders_enabled"] } },
    });
    const values = new Map(rows.map((row) => [row.key, Number(row.value)]));
    return NextResponse.json({
      shippingFee: Number.isSafeInteger(values.get("shipping_fee_pkr")) ? values.get("shipping_fee_pkr") : DEFAULTS.shippingFee,
      freeShippingThreshold: Number.isSafeInteger(values.get("free_shipping_threshold_pkr")) ? values.get("free_shipping_threshold_pkr") : DEFAULTS.freeShippingThreshold,
      ordersEnabled: values.has("store_orders_enabled") ? values.get("store_orders_enabled") === 1 : true,
    });
  } catch {
    return NextResponse.json({ error: "Store settings are unavailable." }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid settings." }, { status: 400 });
  }
  const parsed = storeSettingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter valid delivery amounts." }, { status: 400 });

  try {
    await prisma.$transaction([
      prisma.storeSetting.upsert({
        where: { key: "shipping_fee_pkr" },
        update: { value: String(parsed.data.shippingFee) },
        create: { key: "shipping_fee_pkr", value: String(parsed.data.shippingFee) },
      }),
      prisma.storeSetting.upsert({
        where: { key: "free_shipping_threshold_pkr" },
        update: { value: String(parsed.data.freeShippingThreshold) },
        create: { key: "free_shipping_threshold_pkr", value: String(parsed.data.freeShippingThreshold) },
      }),
      prisma.storeSetting.upsert({
        where: { key: "store_orders_enabled" },
        update: { value: parsed.data.ordersEnabled ? "1" : "0" },
        create: { key: "store_orders_enabled", value: parsed.data.ordersEnabled ? "1" : "0" },
      }),
    ]);
    return NextResponse.json({ success: true, ...parsed.data });
  } catch {
    return NextResponse.json({ error: "Settings could not be saved." }, { status: 503 });
  }
}
