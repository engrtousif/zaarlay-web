import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const runtime = "nodejs";

const updateSchema = z.object({
  categoryId: z.string().min(1).optional(),
  name: z.string().trim().min(2).max(160).optional(),
  slug: z.string().trim().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  sku: z.string().trim().max(80).nullable().optional(),
  price: z.number().int().min(1).max(10000000).optional(),
  compareAtPrice: z.number().int().min(1).max(10000000).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  fabric: z.string().trim().max(160).nullable().optional(),
  care: z.string().trim().max(2000).nullable().optional(),
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid product update." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
    return NextResponse.json({ error: "Enter at least one valid product field." }, { status: 400 });
  }
  try {
    if (parsed.data.price !== undefined || parsed.data.compareAtPrice !== undefined) {
      const current = await prisma.product.findUnique({
        where: { id },
        select: { price: true, compareAtPrice: true },
      });
      if (!current) return NextResponse.json({ error: "Product not found." }, { status: 404 });
      const nextPrice = parsed.data.price ?? current.price;
      const nextCompareAtPrice = parsed.data.compareAtPrice === undefined ? current.compareAtPrice : parsed.data.compareAtPrice;
      if (nextCompareAtPrice !== null && nextCompareAtPrice <= nextPrice) {
        return NextResponse.json({ error: "Regular price must be higher than the sale price." }, { status: 400 });
      }
    }
    if (parsed.data.categoryId) {
      const category = await prisma.category.findFirst({ where: { id: parsed.data.categoryId, isActive: true } });
      if (!category) return NextResponse.json({ error: "Select an active category." }, { status: 400 });
    }
    const product = await prisma.product.update({
      where: { id },
      data: parsed.data,
      include: { category: true, variants: true, images: true },
    });
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "Product not found or a unique SKU/slug is already in use." }, { status: 409 });
  }
}


export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin product removal failed:", error);
    return NextResponse.json({ error: "Product could not be removed. Please try again." }, { status: 500 });
  }
}
