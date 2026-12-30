"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import AdminLogout from "./logout-button";

const navigation = [
  { href: "/admin", label: "Overview", icon: "⌂" },
  { href: "/admin/orders", label: "Orders", icon: "▤" },
  { href: "/admin/products", label: "Products & stock", icon: "◇" },
  { href: "/admin/reports", label: "Reports", icon: "▥" },
  { href: "/admin/settings", label: "Store settings", icon: "⚙" },
];

export default function AdminShell({ children, adminName }: { children: React.ReactNode; adminName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="admin-workspace">
      <aside className={`admin-sidebar ${menuOpen ? "is-open" : ""}`}>
        <Link href="/" className="admin-brand" aria-label="ZAARLAY storefront">
          <img src="/zaarlay-logo.svg" alt="ZAARLAY" />
          <span>STORE CONTROL</span>
        </Link>
        <p className="admin-nav-caption">WORKSPACE</p>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navigation.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
              <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{active && <i />}
            </Link>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-note"><span className="admin-online-dot" /> Store is online <small>ZAARLAY · Pakistan</small></div>
          <Link href="/" className="admin-view-store">↗ <span>View storefront</span></Link>
        </div>
      </aside>
      {menuOpen && <button className="admin-sidebar-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="admin-main-column">
        <header className="admin-work-topbar">
          <button className="admin-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation" aria-expanded={menuOpen}>☰</button>
          <div className="admin-breadcrumb"><span>ZAARLAY</span><b>/</b><strong>{navigation.find((item) => item.href === pathname || (item.href !== "/admin" && pathname.startsWith(item.href)))?.label ?? "Overview"}</strong></div>
          <div className="admin-account"><div className="admin-avatar">{adminName.slice(0, 1).toUpperCase()}</div><div><strong>{adminName}</strong><span>Administrator</span></div><AdminLogout /></div>
        </header>
        {children}
        <footer className="admin-work-footer">© {new Date().getFullYear()} ZAARLAY <span>Elegance in every Essence</span></footer>
      </div>
    </main>
  );
}
