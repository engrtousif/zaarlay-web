import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: string | number | Date | null) {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const orders = await prisma.order.findMany({
      select: {
        orderNumber: true, createdAt: true, customerName: true, customerPhone: true,
        status: true, paymentMethod: true, paymentStatus: true, subtotal: true,
        shippingFee: true, total: true, city: true, province: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5000,
    });
    const headers = ["Order Number", "Created At", "Customer", "Mobile", "Status", "Payment Method", "Payment Status", "Subtotal PKR", "Delivery PKR", "Total PKR", "City", "Province"];
    const rows = orders.map((order) => [
      order.orderNumber, order.createdAt, order.customerName, order.customerPhone,
      order.status, order.paymentMethod, order.paymentStatus, order.subtotal,
      order.shippingFee, order.total, order.city, order.province,
    ]);
    const content = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="zaarlay-orders.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Report export is temporarily unavailable." }, { status: 503 });
  }
}
