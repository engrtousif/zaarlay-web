import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const BASE_URL = "https://www.sajiero.com";
const PAGE_SIZE = 250;
const TEST_STOCK = 50;

type ShopifyVariant = {
  id: number;
  title?: string;
  available?: boolean;
  price?: string;
  compare_at_price?: string | null;
  option1?: string | null;
  option2?: string | null;
  option3?: string | null;
};
type ShopifyProduct = {
  id: number;
  handle: string;
  title: string;
  body_html?: string;
  product_type?: string;
  tags?: string[] | string;
  images?: Array<{ src: string; alt?: string | null }>;
  options?: Array<{ name: string }>;
  variants?: ShopifyVariant[];
};

function categoryFor(product: ShopifyProduct): string {
  const haystack = [product.product_type, product.title, ...(Array.isArray(product.tags) ? product.tags : String(product.tags ?? "").split(","))].join(" ").toLowerCase();
  if (/bra.?panty|bra set|panty set|matching set/.test(haystack)) return "Bra Panty Sets";
  if (/shapewear|shaper|tummy control/.test(haystack)) return "Body Shapers";
  if (/stocking|hosiery/.test(haystack)) return "Stockings";
  if (/panty|panties|brief/.test(haystack)) return "Panties";
  if (/lingerie|babydoll|bodysuit|nightie|robe|kimono/.test(haystack)) return "Lingerie";
  if (/pajama|pyjama|pj set|lounge|trouser|shorts|sleepwear/.test(haystack)) return "PJ Sets";
  if (/camisole|cami|top|tee|t-shirt/.test(haystack)) return "Tops";
  if (/bottom|legging/.test(haystack)) return "Bottoms";
  if (/bra|bralette/.test(haystack)) return "Bras";
  return product.product_type?.trim() || "Other";
}

function cleanDescription(html: string | undefined, title: string): string {
  const text = (html ?? "").replace(/<\/(p|div|li|h[1-6])>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, " ").trim();
  return text.slice(0, 5000) || `${title} — product details imported for ZAARLAY catalogue testing.`;
}

function optionValue(product: ShopifyProduct, variant: ShopifyVariant, kind: "size" | "color"): string {
  const names = product.options ?? [];
  const values = [variant.option1, variant.option2, variant.option3];
  const match = values.filter((value, index) => {
    const name = (names[index]?.name ?? "").toLowerCase();
    return value && (kind === "size" ? /size|cup/.test(name) : /colou?r|shade/.test(name));
  });
  if (match.length) return match.join(" / ");
  if (kind === "size") return values.find((value) => value && !/^(default title)$/i.test(value)) ?? variant.title ?? "One Size";
  return "Default";
}

async function main() {
  const categories = new Map<string, { id: string; image: string | null }>();
  const categoryOrder = ["Bras", "PJ Sets", "Panties", "Bra Panty Sets", "Body Shapers", "Lingerie", "Stockings", "Tops", "Bottoms", "Other"];
  for (const [index, name] of categoryOrder.entries()) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const row = await prisma.category.upsert({
      where: { slug },
      update: { name, isActive: true, sortOrder: index },
      create: { name, slug, sortOrder: index, isActive: true },
    });
    categories.set(name, { id: row.id, image: null });
  }

  await prisma.product.updateMany({ where: { isActive: true }, data: { isActive: false } });
  await prisma.category.updateMany({ where: { isActive: true, slug: { notIn: categoryOrder.map((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")) } }, data: { isActive: false } });

  let imported = 0;
  let skipped = 0;
  for (let page = 1; page <= 20; page += 1) {
    const response = await fetch(`${BASE_URL}/products.json?limit=${PAGE_SIZE}&page=${page}`, { headers: { "User-Agent": "ZAARLAY catalogue testing importer" } });
    if (!response.ok) throw new Error(`Sajiero catalogue request failed: HTTP ${response.status} on page ${page}`);
    const payload = await response.json() as { products?: ShopifyProduct[] };
    const batch = payload.products ?? [];
    if (!batch.length) break;

    for (const source of batch) {
      const variants = (source.variants ?? []).filter((variant) => variant.available === true);
      if (!variants.length || !source.images?.length) { skipped += 1; continue; }
      const categoryName = categoryFor(source);
      const category = categories.get(categoryName) ?? categories.get("Other")!;
      const handle = source.handle || String(source.id);
      const slug = `sj-${handle}`.slice(0, 180);
      const sku = `SJ-${source.id}`;
      const price = Math.round(Number(variants[0].price ?? 0));
      const compare = variants[0].compare_at_price ? Math.round(Number(variants[0].compare_at_price)) : null;
      if (!Number.isFinite(price) || price <= 0) { skipped += 1; continue; }

      const product = await prisma.product.upsert({
        where: { slug },
        update: { name: source.title, description: cleanDescription(source.body_html, source.title), price, compareAtPrice: compare && compare > price ? compare : null, categoryId: category.id, isActive: true, isFeatured: false },
        create: { name: source.title, slug, sku, description: cleanDescription(source.body_html, source.title), price, compareAtPrice: compare && compare > price ? compare : null, categoryId: category.id, isActive: true, isFeatured: false },
      });

      await prisma.productImage.deleteMany({ where: { productId: product.id } });
      await prisma.productImage.createMany({
        data: source.images.slice(0, 8).map((image, index) => ({ productId: product.id, url: image.src, alt: image.alt || source.title, sortOrder: index })),
      });

      for (const variant of source.variants ?? []) {
        const size = optionValue(source, variant, "size").slice(0, 80);
        const color = optionValue(source, variant, "color").slice(0, 80);
        await prisma.productVariant.upsert({
          where: { sku: `SJ-V-${variant.id}` },
          update: { productId: product.id, size, color, isActive: variant.available === true, stockQuantity: variant.available === true ? TEST_STOCK : 0, priceOverride: variant.price ? Math.round(Number(variant.price)) : null },
          create: { productId: product.id, sku: `SJ-V-${variant.id}`, size, color, isActive: variant.available === true, stockQuantity: variant.available === true ? TEST_STOCK : 0, priceOverride: variant.price ? Math.round(Number(variant.price)) : null },
        });
      }
      if (!category.image && source.images[0]?.src) {
        category.image = source.images[0].src;
        await prisma.category.update({ where: { id: category.id }, data: { imageUrl: category.image } });
      }
      imported += 1;
    }
    process.stdout.write(`Imported page ${page}: ${imported} products so far.\n`);
    if (batch.length < PAGE_SIZE) break;
  }

  process.stdout.write(`Sajiero test import complete: ${imported} products imported, ${skipped} unavailable/no-image products skipped. Available variants have temporary test stock ${TEST_STOCK}.\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`Sajiero import failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
