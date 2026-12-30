import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import AdminLogout from "./logout-button";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const [orders, pending, products, lowStock, delivered] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productVariant.count({ where: { isActive: true, stockQuantity: { lte: 3 } } }),
    prisma.order.aggregate({ where: { status: "DELIVERED" }, _sum: { total: true } }),
  ]);

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="brand-mark" href="/" aria-label="ZAARLAY home"><img src="/zaarlay-logo.svg" alt="ZAARLAY — Elegance in every Essence" /></a><div><span>Signed in as {admin.name}</span><AdminLogout /></div></header>
    <section className="admin-content">
      <p className="eyebrow">STORE OVERVIEW</p><h1>Good to see you.</h1><p className="admin-muted">Your store at a glance. All amounts are shown in PKR.</p>
      <div className="admin-stats">
        <article><span>Total orders</span><strong>{orders}</strong></article>
        <article><span>Pending orders</span><strong>{pending}</strong></article>
        <article><span>Active products</span><strong>{products}</strong></article>
        <article><span>Low-stock variants</span><strong>{lowStock}</strong></article>
        <article><span>Delivered sales</span><strong>Rs. {(delivered._sum.total ?? 0).toLocaleString("en-PK")}</strong></article>
      </div>
      <div className="admin-panel"><h2>Management modules</h2><p>Manage the catalogue and fulfilment from these secure store tools.</p><div className="admin-module-grid"><a href="/admin/products"><strong>Products & inventory ↗</strong><span>Catalogue, sizes, colours and stock</span></a><a href="/admin/orders"><strong>Orders ↗</strong><span>Confirmation, fulfilment and returns</span></a><a href="/admin/settings"><strong>Store settings ↗</strong><span>Shipping and free-delivery threshold</span></a><a href="/admin/reports"><strong>Reports ↗</strong><span>Sales summaries and CSV order export</span></a></div></div>
    </section>
  </main>;
}
