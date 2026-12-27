import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminUser, getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { getMessageStats } from "@/lib/data/messages";
import { getOrderStats } from "@/lib/data/orders";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login?next=/admin");

  const admin = await getAdminUser();
  if (!admin) {
    return (
      <main className="wrap" style={{ paddingBlock: "56px 72px", minHeight: "70vh" }}>
        <div className="auth-card">
          <h1>Not an admin</h1>
          <p className="meta">You are signed in as {user.email}, but this account does not have dashboard access.</p>
          <form action={logoutAction}>
            <button className="btn" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </main>
    );
  }

  const [messageStats, orderStats] = await Promise.allSettled([getMessageStats(), getOrderStats()]);
  return <AdminNav email={admin.email} displayName={admin.profile.full_name} role={admin.profile.role} unreadMessages={messageStats.status === "fulfilled" ? messageStats.value.new : 0} newOrders={orderStats.status === "fulfilled" ? orderStats.value.new : 0}>{children}</AdminNav>;
}
