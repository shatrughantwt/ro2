import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminUser, getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");

  const admin = await getAdminUser();
  if (!admin) {
    return (
      <main className="wrap" style={{ paddingBlock: "56px 72px", minHeight: "70vh" }}>
        <div className="auth-card">
          <h1>Not an admin</h1>
          <p className="meta">
            You are signed in as {user.email}, but this account cannot manage the blog.
          </p>
          <form action={logoutAction}>
            <button className="btn" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="blog-admin-shell">
      <AdminNav email={admin.email} />
      <main className="wrap" style={{ paddingBlock: "32px 64px", minHeight: "70vh" }}>
        {children}
      </main>
    </div>
  );
}
