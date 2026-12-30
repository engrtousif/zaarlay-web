import { redirect } from "next/navigation";
import AdminShell from "../admin-shell";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import StockAdjuster from "./stock-adjuster";
import ProductCreateForm from "./product-create-form";
import ProductArchiveButton from "./archive-button";
import ProductEditForm from "./edit-form";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  const defaultCategories = [
    { slug: "everyday-bras", name: "Everyday Bras", sortOrder: 0 },
    { slug: "cotton-panties", name: "Cotton Panties", sortOrder: 1 },
    { slug: "seamless-briefs", name: "Seamless Briefs", sortOrder: 2 },
    { slug: "matching-sets", name: "Matching Sets", sortOrder: 3 },
    { slug: "premium-lace-sets", name: "Premium Lace Sets", sortOrder: 4 },
    { slug: "nightwear", name: "Nightwear", sortOrder: 5 },
    { slug: "shapewear", name: "Shapewear", sortOrder: 6 },
  ];
  await Promise.all(defaultCategories.map((category) => prisma.category.upsert({
    where: { slug: category.slug },
    update: { isActive: true, sortOrder: category.sortOrder },
    create: category,
  })));

  const [products, categories] = await Promise.all([prisma.product.findMany({
    include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: { orderBy: [{ size: "asc" }, { color: "asc" }] } },
    orderBy: { createdAt: "desc" },
  }), prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } })]);

  return <AdminShell adminName={admin.name}>
    <section className="admin-page-content">
      <p className="eyebrow">CATALOGUE & INVENTORY</p><h1>Products</h1><p className="admin-muted">Initial catalogue entries use planning prices. Enter actual stock only after physically verifying inventory.</p><ProductCreateForm categories={categories} />
      {products.length === 0 ? <div className="admin-panel"><p>No products yet. Run the catalogue seed after database setup.</p></div> : <div className="admin-product-list">{products.map((product) => <article className="admin-product-card" key={product.id}>
        <div className="admin-product-head"><div className="admin-product-identity">{product.images[0]?.url ? <img className="admin-product-list-image" src={product.images[0].url} alt={product.images[0].alt || product.name} loading="lazy" /> : <div className="admin-product-list-image admin-product-image-placeholder" aria-label="No product image">No image</div>}<div><strong>{product.name}</strong><span>{product.category.name} · {product.sku || "No SKU"} · {product.isActive ? "Active" : "Archived"}</span></div></div><div className="admin-product-actions"><div className="admin-price-stack"><b>Rs. {product.price.toLocaleString("en-PK")}</b>{product.compareAtPrice && product.compareAtPrice > product.price && <><del>Rs. {product.compareAtPrice.toLocaleString("en-PK")}</del><small>{Math.round((1 - product.price / product.compareAtPrice) * 100)}% OFF</small></>}</div><ProductEditForm id={product.id} initialName={product.name} initialPrice={product.price} initialCompareAtPrice={product.compareAtPrice} initialDescription={product.description} /><ProductArchiveButton id={product.id} /></div></div>
        <p>{product.description}</p>
        <div className="admin-variant-list">{product.variants.map((variant) => <div key={variant.id}><span>{variant.size || "One size"} · {variant.color || "No colour"} · {variant.sku}</span><StockAdjuster id={variant.id} stock={variant.stockQuantity} /></div>)}</div>
      </article>)}</div>}
    </section>
  </AdminShell>;
}
