import { redirect } from "next/navigation";
import AdminShell from "../admin-shell";
import { getAdminSession } from "@/lib/auth";
import StoreSettingsForm from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return <AdminShell adminName={admin.name}>
    <section className="admin-page-content"><p className="eyebrow">STORE CONFIGURATION</p><h1>Delivery settings</h1><p className="admin-muted">Set delivery pricing for customer checkout.</p><div className="admin-panel settings-panel"><StoreSettingsForm /></div></section>
  </AdminShell>;
}
