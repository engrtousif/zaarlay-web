import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { pakistanPhoneSchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const trackingQuery = z.object({
  orderNumber: z.string().trim().min(5).max(50),
  phone: pakistanPhoneSchema,
});

export async function GET(request: NextRequest) {
  const parsed = trackingQuery.safeParse({
    orderNumber: request.nextUrl.searchParams.get("orderNumber"),
    phone: request.nextUrl.searchParams.get("phone"),
  });
  if (!parsed.success) return NextResponse.json({ error: "Enter your order number and checkout mobile number." }, { status: 400 });

  try {
    const order = await prisma.order.findFirst({
      where: {
        orderNumber: parsed.data.orderNumber.toUpperCase(),
        customerPhone: parsed.data.phone,
      },
      select: {
        orderNumber: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        courierName: true,
        trackingNumber: true,
        statusHistory: { select: { to: true, note: true, createdAt: true }, orderBy: { createdAt: "asc" } },
      },
    });
    if (!order) return NextResponse.json({ error: "We could not find an order with those details." }, { status: 404 });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Order tracking is temporarily unavailable." }, { status: 503 });
  }
}
