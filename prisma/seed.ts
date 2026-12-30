import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const catalogue = [
  { slug: "everyday-bras", name: "Everyday Bras", image: "/zaarlay-product-catalog.webp", imagePosition: "0% 0%", product: { name: "Everyday Comfort Bra", slug: "everyday-comfort-bra", sku: "VEL-BRA-001", price: 1590, description: "A soft, everyday essential designed around comfort and a confident fit.", sizes: ["32", "34", "36", "38"], colors: ["Rose", "Nude"] } },
  { slug: "cotton-panties", name: "Cotton Panties", image: "/zaarlay-product-catalog.webp", imagePosition: "33.333% 0%", product: { name: "Pure Cotton Brief", slug: "pure-cotton-brief", sku: "VEL-PAN-001", price: 550, description: "Breathable cotton comfort for your daily routine.", sizes: ["S", "M", "L", "XL"], colors: ["Ivory", "Blush"] } },
  { slug: "seamless-briefs", name: "Seamless Briefs", image: "/zaarlay-product-catalog.webp", imagePosition: "66.666% 0%", product: { name: "Second-Skin Seamless Brief", slug: "second-skin-seamless-brief", sku: "VEL-SEA-001", price: 750, description: "A smooth, minimal layer made to feel effortless under outfits.", sizes: ["S", "M", "L", "XL"], colors: ["Nude", "Black"] } },
  { slug: "matching-sets", name: "Matching Sets", image: "/zaarlay-product-catalog.webp", imagePosition: "100% 0%", product: { name: "The Signature Set", slug: "the-signature-set", sku: "VEL-SET-001", price: 2490, description: "A coordinated set that brings a little elegance to everyday moments.", sizes: ["32", "34", "36", "38"], colors: ["Plum", "Rose"] } },
  { slug: "premium-lace-sets", name: "Premium Lace Sets", image: "/zaarlay-product-catalog.webp", imagePosition: "0% 100%", product: { name: "Élan Lace Set", slug: "elan-lace-set", sku: "VEL-LAC-001", price: 3490, description: "Refined lace detailing with a soft, feminine finish.", sizes: ["32", "34", "36"], colors: ["Wine", "Black"] } },
  { slug: "nightwear", name: "Nightwear", image: "/zaarlay-product-catalog.webp", imagePosition: "33.333% 100%", product: { name: "Cloud Nine Nightwear", slug: "cloud-nine-nightwear", sku: "VEL-NIT-001", price: 2790, description: "An easy, relaxed silhouette for slower evenings and restful nights.", sizes: ["S", "M", "L", "XL"], colors: ["Blue", "Ivory"] } },
  { slug: "shapewear", name: "Shapewear", image: "/zaarlay-product-catalog.webp", imagePosition: "66.666% 100%", product: { name: "Sculpt & Smooth Shapewear", slug: "sculpt-smooth-shapewear", sku: "VEL-SHA-001", price: 2990, description: "A smoothing layer designed to sit comfortably beneath your look.", sizes: ["S", "M", "L", "XL"], colors: ["Mocha", "Black"] } },
];

async function main() {
  for (const [index, entry] of catalogue.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: entry.slug },
      update: { name: entry.name, isActive: true, sortOrder: index },
      create: { slug: entry.slug, name: entry.name, sortOrder: index },
    });
    const { sizes, colors, ...productData } = entry.product;
    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        categoryId: category.id,
        isActive: true,
        isFeatured: index < 4,
      },
      create: {
        ...productData,
        categoryId: category.id,
        isFeatured: index < 4,
      },
    });
    for (const size of sizes) {
      for (const color of colors) {
        const sku = `${productData.sku}-${size}-${color.toUpperCase()}`;
        await prisma.productVariant.upsert({
          where: { sku },
          update: { size, color, isActive: true },
          create: { productId: product.id, sku, size, color, stockQuantity: 0 },
        });
      }
    }
  }
  process.stdout.write("ZAARLAY starter catalogue seeded. Variant stock remains zero until real inventory is entered.\n");
}

main().catch(() => {
  process.stderr.write("Catalogue seed failed. Check database configuration and migrations.\n");
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
