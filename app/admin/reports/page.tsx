import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  const [delivered, deliveredCount, pending, cancelled, allOrders, topProducts] = await Promise.all([
    prisma.order.aggregate({ where: { status: "DELIVERED" }, _sum: { total: true } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"] } } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),
    prisma.order.count(),
    prisma.orderItem.groupBy({
      by: ["productName"],
      where: { order: { status: "DELIVERED" } },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: "desc" } },
      take: 10,
    }),
  ]);

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="brand-mark" href="/"><span className="brand-v">V</span><span>ZAARLAY</span></a><div><a href="/admin">Dashboard</a><a href="/admin/orders">Orders</a><a href="/admin/products">Products</a><span>{admin.name}</span></div></header>
    <section className="admin-content"><p className="eyebrow">STORE PERFORMANCE</p><h1>Reports</h1><p className="admin-muted">Summary of recorded store activity. Sales are counted when orders are marked delivered.</p>
      <div className="admin-stats"><article><span>All orders</span><strong>{allOrders}</strong></article><article><span>Delivered orders</span><strong>{deliveredCount}</strong></article><article><span>Delivered sales</span><strong>Rs. {(delivered._sum.total ?? 0).toLocaleString("en-PK")}</strong></article><article><span>In progress</span><strong>{pending}</strong></article><article><span>Cancelled</span><strong>{cancelled}</strong></article></div>
      <div className="admin-panel"><div className="reports-heading"><h2>Top delivered products</h2><a href="/api/admin/reports/orders.csv">EXPORT ORDERS CSV ↗</a></div>
        {topProducts.length === 0 ? <p>No delivered sales recorded yet.</p> : <div className="report-product-list">{topProducts.map((product) => <div key={product.productName}><strong>{product.productName}</strong><span>{product._sum.quantity ?? 0} units</span><b>Rs. {(product._sum.lineTotal ?? 0).toLocaleString("en-PK")}</b></div>)}</div>}
      </div>
    </section>
  </main>;
}
