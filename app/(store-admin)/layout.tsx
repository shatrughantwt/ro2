import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminUser, getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { getMessageStats } from "@/lib/data/messages";
import { getOrderStats } from "@/lib/data/orders";
import { poppins } from "@/lib/fonts";
import "../(blog)/blog.css";
import "../(blog)/admin/admin.css";
import "../card-select.css";

export const metadata: Metadata = { title: "Shop Admin | Shape Squad", robots: { index: false, follow: false } };

export default async function StoreAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login?next=/store/admin");
  const admin = await getAdminUser();
  if (!admin) return <html lang="en" className={poppins.variable}><body className="central-auth-body"><main className="admin-login-page"><div className="auth-card"><h1>Dashboard access unavailable</h1><p className="meta">This account does not have an active admin role.</p><form action={logoutAction}><button className="btn" type="submit">Sign out</button></form></div></main></body></html>;
  const [messageStats, orderStats] = await Promise.allSettled([getMessageStats(), getOrderStats()]);
  return <html lang="en" className={poppins.variable}><body><AdminNav email={admin.email} displayName={admin.profile.full_name} role={admin.profile.role} unreadMessages={messageStats.status === "fulfilled" ? messageStats.value.new : 0} newOrders={orderStats.status === "fulfilled" ? orderStats.value.new : 0}>{children}</AdminNav></body></html>;
}
