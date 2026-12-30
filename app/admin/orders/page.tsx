import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import OrderStatusControl from "./status-control";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="brand-mark" href="/"><span className="brand-z">Z</span><span>ZAARLAY</span></a><div><a href="/admin">Dashboard</a><a href="/admin/products">Products</a><span>{admin.name}</span></div></header>
    <section className="admin-content">
      <p className="eyebrow">FULFILMENT</p><h1>Orders</h1><p className="admin-muted">Latest 100 orders. Status changes follow the store's fulfilment workflow.</p>
      {orders.length === 0 ? <div className="admin-panel"><p>No orders have been placed yet.</p></div> : <div className="admin-order-list">{orders.map((order) => <article className="admin-order-card" key={order.id}>
        <div className="admin-order-head"><div><strong>{order.orderNumber}</strong><span>{order.createdAt.toLocaleString("en-PK")}</span></div><b>Rs. {order.total.toLocaleString("en-PK")}</b></div>
        <div className="admin-order-details"><div><small>CUSTOMER</small><strong>{order.customerName}</strong><span>{order.customerPhone}</span><span>{order.city}, {order.province}</span></div><div><small>PAYMENT</small><strong>{order.paymentMethod.replace("_", " ")}</strong><span>{order.paymentStatus.replace(/_/g, " ")}</span></div><div><small>DELIVERY ADDRESS</small><span>{order.shippingAddress}</span></div></div>
        <div className="admin-order-items">{order.items.map((item) => <span key={item.id}>{item.productName} · {item.size || "—"} · {item.color || "—"} × {item.quantity}</span>)}</div>
        <OrderStatusControl id={order.id} status={order.status} courierName={order.courierName} trackingNumber={order.trackingNumber} />
      </article>)}</div>}
    </section>
  </main>;
}
