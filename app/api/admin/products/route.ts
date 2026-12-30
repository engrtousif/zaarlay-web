import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productAdminSchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const products = await prisma.product.findMany({
    include: { category: true, variants: true, images: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid product details." }, { status: 400 });
  }
  const parsed = productAdminSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please review the product fields.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });

  try {
    const { variants, imageUrl, ...productData } = parsed.data;
    const category = await prisma.category.findFirst({ where: { id: productData.categoryId, isActive: true } });
    if (!category) return NextResponse.json({ error: "Select an active category." }, { status: 400 });

    const existingSlug = await prisma.product.findUnique({ where: { slug: productData.slug }, select: { id: true } });
    if (existingSlug) return NextResponse.json({ error: "This product URL slug is already in use. Change the product name or URL slug." }, { status: 409 });

    if (productData.sku) {
      const existingSku = await prisma.product.findUnique({ where: { sku: productData.sku }, select: { id: true } });
      if (existingSku) return NextResponse.json({ error: "This product SKU is already in use. Enter a different SKU prefix." }, { status: 409 });
    }

    const variantSkus = variants.map((variant) => variant.sku);
    if (new Set(variantSkus).size !== variantSkus.length) {
      return NextResponse.json({ error: "Some size/colour combinations create duplicate SKUs. Check the sizes and colours." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        ...productData,
        ...(imageUrl ? { images: { create: [{ url: imageUrl, alt: parsed.data.name, sortOrder: 0 }] } } : {}),
        variants: { create: variants },
      },
      include: { category: true, variants: true, images: true },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Admin product creation failed:", error);
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    if (code === "P2002") return NextResponse.json({ error: "A product or variant SKU/slug is already in use. Use a unique SKU prefix and URL slug." }, { status: 409 });
    if (code === "P2003") return NextResponse.json({ error: "The selected category is no longer available. Refresh the page and select a category again." }, { status: 400 });
    return NextResponse.json({ error: "Product could not be saved. Please check the required fields and try again." }, { status: 500 });
  }
}
