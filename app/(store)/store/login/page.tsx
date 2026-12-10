import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Store admin sign in | Shape Squad",
  robots: { index: false, follow: false },
};

export default async function StoreLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : "/store/admin";

  return (
    <main className="store-admin-login-page">
      <LoginForm next={next} audience="store" />
    </main>
  );
}
