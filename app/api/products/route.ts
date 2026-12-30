import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productQuerySchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const parsed = productQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product filters." }, { status: 400 });
  }

  const { category, search, featured, limit } = parsed.data;
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(category ? { category: { slug: category, isActive: true } } : {}),
        ...(featured ? { isFeatured: featured === "true" } : {}),
        ...(search ? { OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ] } : {}),
      },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: [{ size: "asc" }, { color: "asc" }] },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Product catalogue is temporarily unavailable." }, { status: 503 });
  }
}
