import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin sign in | Shape Squad", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : "/admin";
  return <main className="admin-login-page"><div className="admin-login-brand"><span className="admin-brand-mark">SS</span><span><strong>Shape Squad</strong><small>Central admin workspace</small></span></div><LoginForm next={next} audience="admin" /></main>;
}
