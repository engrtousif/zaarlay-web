"use client";

export default function AdminLogout() {
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }
  return <button className="admin-logout" onClick={logout}>Sign out</button>;
}
