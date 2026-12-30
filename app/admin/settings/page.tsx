import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import StoreSettingsForm from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return <main className="admin-shell">
    <header className="admin-topbar"><a className="brand-mark" href="/"><span className="brand-v">V</span><span>ZAARLAY</span></a><div><a href="/admin">Dashboard</a><a href="/admin/products">Products</a><a href="/admin/orders">Orders</a><span>{admin.name}</span></div></header>
    <section className="admin-content"><p className="eyebrow">STORE CONFIGURATION</p><h1>Delivery settings</h1><p className="admin-muted">Set delivery pricing for customer checkout.</p><div className="admin-panel settings-panel"><StoreSettingsForm /></div></section>
  </main>;
}
