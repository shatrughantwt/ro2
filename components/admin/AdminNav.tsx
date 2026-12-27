"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/auth";
import { StoreAdminThemeToggle } from "@/components/admin/StoreAdminThemeToggle";
import type { AdminRole } from "@/lib/auth";

const links = [
  { label: "Overview", href: "/admin", icon: "◫", group: "Workspace" },
  { label: "Gym website", href: "/admin/gym", icon: "⌂", group: "Workspace" },
  { label: "Blog management", href: "/admin/posts", icon: "▤", group: "Workspace" },
  { label: "Shop overview", href: "/store/admin", icon: "▣", group: "Workspace" },
  { label: "Shop products", href: "/store/admin/products", icon: "◫", group: "Workspace" },
  { label: "Shop orders", href: "/store/admin/orders", icon: "▤", group: "Workspace" },
  { label: "Enquiries", href: "/admin/messages", icon: "✉", group: "Workspace" },
  { label: "Media library", href: "/admin/media", icon: "▧", group: "Manage" },
  { label: "Users & permissions", href: "/admin/users", icon: "♙", group: "Manage" },
  { label: "Settings", href: "/admin/settings", icon: "⚙", group: "Manage" },
];

export function AdminNav({ email, displayName, role, unreadMessages, newOrders, children }: { email?: string | null; displayName?: string | null; role: AdminRole; unreadMessages: number; newOrders: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const current = links.find((link) => link.href === pathname) ?? ((pathname === "/admin/new" || pathname.startsWith("/admin/edit/")) ? links.find((link) => link.href === "/admin/posts") : links.find((link) => pathname.startsWith(link.href) && link.href !== "/admin")) ?? links[0];
  const name = displayName?.trim() || email?.split("@")[0] || "Admin";
  const visibleLinks = links.filter((link) => role === "super_admin" || link.href === "/admin/settings" || link.href === "/admin" || link.href === "/admin/media" || (role === "gym_editor" && ["/admin/gym", "/admin/messages"].includes(link.href)) || (role === "blog_editor" && link.href === "/admin/posts") || (role === "shop_manager" && link.href.startsWith("/store/admin")));
  return <div className={`central-admin ${mobileOpen ? "sidebar-open" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}>
    <button className="admin-sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/admin" onClick={() => setMobileOpen(false)}><span className="admin-brand-mark">SS</span><span><strong>Shape Squad</strong><small>Admin workspace</small></span></Link>
      <div className="admin-nav-group"><span className="admin-nav-label">WORKSPACE</span>{visibleLinks.filter((link) => link.group === "Workspace").map((link) => <Link key={link.href} className={`admin-side-link ${current.href === link.href ? "active" : ""}`} href={link.href} onClick={() => setMobileOpen(false)}><span className="admin-link-icon">{link.icon}</span>{link.label}{link.href === "/store/admin/orders" && newOrders > 0 ? <b>{newOrders}</b> : link.href === "/admin/messages" && unreadMessages > 0 ? <b>{unreadMessages}</b> : null}</Link>)}</div>
      <div className="admin-nav-group"><span className="admin-nav-label">MANAGE</span>{visibleLinks.filter((link) => link.group === "Manage").map((link) => <Link key={link.href} className={`admin-side-link ${current.href === link.href ? "active" : ""}`} href={link.href} onClick={() => setMobileOpen(false)}><span className="admin-link-icon">{link.icon}</span>{link.label}</Link>)}</div>
      <div className="admin-sidebar-bottom"><a href="/" target="_blank" rel="noreferrer" className="admin-preview-link"><span>↗</span> View website</a><div className="admin-profile"><span className="admin-avatar">{name.slice(0, 1).toUpperCase()}</span><span className="admin-profile-copy"><strong>{name}</strong><small>{email}</small></span><details className="admin-account-menu"><summary aria-label="Account menu">···</summary><div><span>{email}</span><form action={logoutAction}><button type="submit">Sign out</button></form></div></details></div></div>
    </aside>
    <div className="admin-workspace"><header className="admin-topbar"><div className="admin-topbar-left"><button className="admin-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><span/><span/><span/></button><button className="admin-collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>☰</button><div><div className="admin-breadcrumb"><Link href="/admin">Workspace</Link><span>/</span><strong>{current.label}</strong></div><h1>{current.label}</h1></div></div><div className="admin-topbar-actions"><StoreAdminThemeToggle className="admin-theme-toggle"/>{role === "super_admin" || role === "gym_editor" ? <Link className="admin-notification" href="/admin/messages" aria-label={`${unreadMessages} new enquiries`} title={`${unreadMessages} new enquiries`}><span>✉</span>{unreadMessages > 0 ? <i>{unreadMessages}</i> : null}</Link> : null}{role === "super_admin" || role === "shop_manager" ? <Link className="admin-notification" href="/store/admin/orders" aria-label={`${newOrders} new orders`} title={`${newOrders} new orders`}><span>▣</span>{newOrders > 0 ? <i>{newOrders}</i> : null}</Link> : null}<span className="admin-top-user">{name}</span></div></header><main className="admin-main">{children}</main></div>
  </div>;
}
