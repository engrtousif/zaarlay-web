import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import AdminShell from "./admin-shell";

export const dynamic = "force-dynamic";

const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
const statusLabel: Record<string, string> = {
  PENDING: "Pending", CONFIRMED: "Confirmed", PROCESSING: "Processing",
  SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested", RETURNED: "Returned",
};

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");

  const todayParts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const datePart = (type: string) => todayParts.find((part) => part.type === type)?.value ?? "";
  const startOfDay = new Date(`${datePart("year")}-${datePart("month")}-${datePart("day")}T00:00:00+05:00`);
  const [orders, pending, products, lowStock, delivered, todayOrders, recentOrders, attentionOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"] } } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productVariant.count({ where: { isActive: true, stockQuantity: { lte: 3 } } }),
    prisma.order.aggregate({ where: { status: "DELIVERED" }, _sum: { total: true } }),
    prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
    prisma.order.findMany({ take: 7, orderBy: { createdAt: "desc" }, select: { id: true, orderNumber: true, customerName: true, total: true, status: true, createdAt: true } }),
    prisma.order.findMany({ where: { status: { in: ["PENDING", "RETURN_REQUESTED"] } }, take: 4, orderBy: { createdAt: "asc" }, select: { id: true, orderNumber: true, customerName: true, status: true, total: true } }),
  ]);

  return <AdminShell adminName={admin.name}>
    <section className="admin-page-content">
      <div className="admin-welcome-row">
        <div><p className="admin-kicker">YOUR STORE AT A GLANCE</p><h1>Good day, {admin.name.split(" ")[0]}.</h1><p>Here’s what’s happening with your store today.</p></div>
        <div className="admin-date-chip"><span>◷</span>{new Date().toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
      </div>

      <div className="admin-quick-actions">
        <Link href="/admin/orders"><span>＋</span><div><strong>Manage orders</strong><small>Review and update fulfilment</small></div><b>↗</b></Link>
        <Link href="/admin/products"><span>◇</span><div><strong>Manage products</strong><small>Catalogue, variants and stock</small></div><b>↗</b></Link>
        <Link href="/admin/reports"><span>▥</span><div><strong>View reports</strong><small>Sales performance and exports</small></div><b>↗</b></Link>
      </div>

      <div className="admin-section-heading"><div><p className="admin-kicker">PERFORMANCE</p><h2>Store overview</h2></div><span>All amounts in PKR</span></div>
      <div className="admin-metric-grid">
        <article className="admin-metric-card"><div className="admin-metric-top"><span>Total orders</span><i>▤</i></div><strong>{orders.toLocaleString("en-PK")}</strong><small><b>{todayOrders}</b> placed today</small></article>
        <article className="admin-metric-card"><div className="admin-metric-top"><span>Orders to fulfil</span><i>◷</i></div><strong>{pending.toLocaleString("en-PK")}</strong><small>Awaiting completion</small></article>
        <article className="admin-metric-card"><div className="admin-metric-top"><span>Active products</span><i>◇</i></div><strong>{products.toLocaleString("en-PK")}</strong><small>Visible in your catalogue</small></article>
        <article className={`admin-metric-card ${lowStock > 0 ? "is-warning" : ""}`}><div className="admin-metric-top"><span>Low-stock variants</span><i>!</i></div><strong>{lowStock.toLocaleString("en-PK")}</strong><small>{lowStock > 0 ? "Needs an inventory check" : "Stock levels look healthy"}</small></article>
        <article className="admin-metric-card admin-revenue-card"><div className="admin-metric-top"><span>Delivered sales</span><i>₨</i></div><strong>{money(delivered._sum.total ?? 0)}</strong><small>Revenue from delivered orders</small></article>
      </div>

      <div className="admin-dashboard-columns">
        <section className="admin-dashboard-panel">
          <div className="admin-panel-heading"><div><p className="admin-kicker">LATEST ACTIVITY</p><h2>Recent orders</h2></div><Link href="/admin/orders">View all orders ↗</Link></div>
          {recentOrders.length === 0 ? <div className="admin-empty-state"><span>▤</span><strong>No orders yet</strong><p>New customer orders will appear here.</p></div> :
            <div className="admin-recent-orders"><div className="admin-table-head"><span>ORDER</span><span>CUSTOMER</span><span>STATUS</span><span>TOTAL</span></div>
              {recentOrders.map((order) => <Link href="/admin/orders" className="admin-recent-order" key={order.id}>
                <strong>{order.orderNumber}</strong><span>{order.customerName}</span><em className={`admin-status-tag status-${order.status.toLowerCase().replace(/_/g, "-")}`}>{statusLabel[order.status] ?? order.status}</em><b>{money(order.total)}</b>
              </Link>)}
            </div>}
        </section>

        <section className="admin-dashboard-panel admin-attention-panel">
          <div className="admin-panel-heading"><div><p className="admin-kicker">NEEDS YOUR ATTENTION</p><h2>Order queue</h2></div><span className="admin-count-bubble">{attentionOrders.length}</span></div>
          {attentionOrders.length === 0 ? <div className="admin-clear-state"><span>✓</span><strong>All caught up</strong><p>No pending or return-requested orders right now.</p></div> :
            <div className="admin-attention-list">{attentionOrders.map((order) => <Link href="/admin/orders" key={order.id}><span className="admin-attention-dot" /><div><strong>{order.orderNumber}</strong><small>{order.customerName} · {statusLabel[order.status]}</small></div><b>{money(order.total)}</b></Link>)}</div>}
          <Link href="/admin/orders" className="admin-panel-bottom-link">Open order management <span>→</span></Link>
        </section>
      </div>
    </section>
  </AdminShell>;
}
