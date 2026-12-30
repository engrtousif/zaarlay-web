import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stockAdjustmentSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid stock adjustment." }, { status: 400 });
  }
  const parsed = stockAdjustmentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid stock quantity." }, { status: 400 });

  try {
    const result = await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({ where: { id } });
      if (!variant) throw new Error("VARIANT_NOT_FOUND");
      const difference = parsed.data.stockQuantity - variant.stockQuantity;
      const updated = await tx.productVariant.update({
        where: { id },
        data: { stockQuantity: parsed.data.stockQuantity },
      });
      if (difference !== 0) {
        await tx.inventoryMovement.create({
          data: {
            variantId: id,
            type: "ADJUSTMENT",
            quantity: difference,
            note: parsed.data.note || `Stock adjusted by admin ${admin.id}.`,
          },
        });
      }
      return updated;
    });
    return NextResponse.json({ variant: result });
  } catch (error) {
    if (error instanceof Error && error.message === "VARIANT_NOT_FOUND") {
      return NextResponse.json({ error: "Product variant not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Stock could not be updated." }, { status: 503 });
  }
}
