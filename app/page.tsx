import { prisma } from "@/lib/prisma";
import Storefront, { type StoreProduct } from "./components/storefront";

export const dynamic = "force-dynamic";

const fallbackTones = ["rose", "sand", "sage", "plum", "wine", "blue", "mocha"];

export default async function HomePage() {
  let initialProducts: StoreProduct[] = [];
  try {
    const databaseProducts = await prisma.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      include: {
        category: { select: { name: true, slug: true } },
        variants: { where: { isActive: true, stockQuantity: { gt: 0 } }, orderBy: [{ size: "asc" }, { color: "asc" }] },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 1500,
    });

    initialProducts = databaseProducts.map((product, index) => ({
      id: product.id,
      imageUrl: product.images[0]?.url ?? null,
      name: product.name,
      category: product.category.name,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      description: product.description,
      sizes: [...new Set(product.variants.map((variant) => variant.size).filter((size): size is string => Boolean(size)))],
      colors: [...new Set(product.variants.map((variant) => variant.color).filter((color): color is string => Boolean(color)))],
      sku: product.sku || product.slug,
      tone: fallbackTones[index % fallbackTones.length],
      label: product.isFeatured ? "Featured" : undefined,
      variants: product.variants.map((variant) => ({ sku: variant.sku, size: variant.size ?? "One Size", color: variant.color ?? "Default" })),
      imagePosition: ({"everyday-comfort-bra":"0% 0%","pure-cotton-brief":"33.333% 0%","second-skin-seamless-brief":"66.666% 0%","the-signature-set":"100% 0%","elan-lace-set":"0% 100%","cloud-nine-nightwear":"33.333% 100%","sculpt-smooth-shapewear":"66.666% 100%"} as Record<string,string>)[product.slug] ?? "0% 0%",
    }));
  } catch {
    // The Vercel preview can render the starter catalogue before a database is connected.
  }

  return <Storefront initialProducts={initialProducts.length ? initialProducts : undefined} />;
}
