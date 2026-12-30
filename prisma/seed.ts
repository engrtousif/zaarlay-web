import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const catalogue = [
  { slug: "everyday-bras", name: "Everyday Bras", image: "https://fashiolabs.com/min/images/bra-ai-generator/product-rose.png", imagePosition: "0% 0%", product: { name: "Everyday Comfort Bra", slug: "everyday-comfort-bra", sku: "ZAA-BRA-001", imageUrl: "https://fashiolabs.com/min/images/bra-ai-generator/product-rose.png", price: 1590, description: "A soft, everyday essential designed around comfort and a confident fit.", sizes: ["32", "34", "36", "38"], colors: ["Rose", "Nude"] } },
  { slug: "cotton-panties", name: "Cotton Panties", image: "https://st.bigc-cs.com/cdn-cgi/image/format%3Dwebp%2Cquality%3D90/public/media/catalog/product/83/20/2000008094283/2000008094283_3-20240920091945-.jpg", imagePosition: "33.333% 0%", product: { name: "Pure Cotton Brief", slug: "pure-cotton-brief", sku: "ZAA-PAN-001", imageUrl: "https://st.bigc-cs.com/cdn-cgi/image/format%3Dwebp%2Cquality%3D90/public/media/catalog/product/83/20/2000008094283/2000008094283_3-20240920091945-.jpg", price: 550, description: "Breathable cotton comfort for your daily routine.", sizes: ["S", "M", "L", "XL"], colors: ["Ivory", "Blush"] } },
  { slug: "seamless-briefs", name: "Seamless Briefs", image: "https://choicelegacy.com.bd/cdn/shop/files/WhatsAppImage2026-04-08at6.13.58PM_1.jpg?v=1775650636&width=2000", imagePosition: "66.666% 0%", product: { name: "Second-Skin Seamless Brief", slug: "second-skin-seamless-brief", sku: "ZAA-SEA-001", imageUrl: "https://choicelegacy.com.bd/cdn/shop/files/WhatsAppImage2026-04-08at6.13.58PM_1.jpg?v=1775650636&width=2000", price: 750, description: "A smooth, minimal layer made to feel effortless under outfits.", sizes: ["S", "M", "L", "XL"], colors: ["Nude", "Black"] } },
  { slug: "matching-sets", name: "Matching Sets", image: "https://www.lumine.ne.jp/uploads/images/resized/880x880/lumine/000062/000062/761f3b36.jpg", imagePosition: "100% 0%", product: { name: "The Signature Set", slug: "the-signature-set", sku: "ZAA-SET-001", imageUrl: "https://www.lumine.ne.jp/uploads/images/resized/880x880/lumine/000062/000062/761f3b36.jpg", price: 2490, description: "A coordinated set that brings a little elegance to everyday moments.", sizes: ["32", "34", "36", "38"], colors: ["Plum", "Rose"] } },
  { slug: "premium-lace-sets", name: "Premium Lace Sets", image: "https://glovo.dhmedia.io/image/global-catalog-glovo/nv-global-catalog/sw/a31fc1bd-c754-442b-a92a-8b50826e4ba4.png", imagePosition: "0% 100%", product: { name: "Élan Lace Set", slug: "elan-lace-set", sku: "ZAA-LAC-001", imageUrl: "https://glovo.dhmedia.io/image/global-catalog-glovo/nv-global-catalog/sw/a31fc1bd-c754-442b-a92a-8b50826e4ba4.png", price: 3490, description: "Refined lace detailing with a soft, feminine finish.", sizes: ["32", "34", "36"], colors: ["Wine", "Black"] } },
  { slug: "nightwear", name: "Nightwear", image: "https://www.tcdn.com.br/img/img_prod/1104848/conjunto_menina_moca_com_bojo_3434_2_d2be7a15905feb911b6a17ed746e5cb7.jpg", imagePosition: "33.333% 100%", product: { name: "Cloud Nine Nightwear", slug: "cloud-nine-nightwear", sku: "ZAA-NIT-001", imageUrl: "https://www.tcdn.com.br/img/img_prod/1104848/conjunto_menina_moca_com_bojo_3434_2_d2be7a15905feb911b6a17ed746e5cb7.jpg", price: 2790, description: "An easy, relaxed silhouette for slower evenings and restful nights.", sizes: ["S", "M", "L", "XL"], colors: ["Blue", "Ivory"] } },
  { slug: "shapewear", name: "Shapewear", image: "https://down-my.img.susercontent.com/file/cn-11134208-7ras8-m3oerd2adv201d", imagePosition: "66.666% 100%", product: { name: "Sculpt & Smooth Shapewear", slug: "sculpt-smooth-shapewear", sku: "ZAA-SHA-001", imageUrl: "https://down-my.img.susercontent.com/file/cn-11134208-7ras8-m3oerd2adv201d", price: 2990, description: "A smoothing layer designed to sit comfortably beneath your look.", sizes: ["S", "M", "L", "XL"], colors: ["Mocha", "Black"] } },
];

async function main() {
  for (const [index, entry] of catalogue.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: entry.slug },
      update: { name: entry.name, imageUrl: entry.image, isActive: true, sortOrder: index },
      create: { slug: entry.slug, name: entry.name, imageUrl: entry.image, sortOrder: index },
    });
    const { sizes, colors, imageUrl, ...productData } = entry.product;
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
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.create({ data: { productId: product.id, url: imageUrl, alt: `${productData.name} product photograph`, sortOrder: 0 } });
    for (const size of sizes) {
      for (const color of colors) {
        const sku = `${productData.sku}-${size}-${color.toUpperCase()}`;
        await prisma.productVariant.upsert({
          where: { sku },
          update: { size, color, isActive: true, stockQuantity: 50 },
          create: { productId: product.id, sku, size, color, stockQuantity: 50 },
        });
      }
    }
  }
  process.stdout.write("ZAARLAY starter catalogue seeded. Each active size and colour variant is initialized to 50 pieces.\n");
}

main().catch(() => {
  process.stderr.write("Catalogue seed failed. Check database configuration and migrations.\n");
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
