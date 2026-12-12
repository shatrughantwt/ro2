import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { poppins } from "@/lib/fonts";
import { getAdminUser, getSessionUser } from "@/lib/auth";
import { logoutStoreAction } from "@/lib/actions/auth";
import { StoreAdminThemeToggle } from "@/components/admin/StoreAdminThemeToggle";
import "../(blog)/blog.css";
import "../card-select.css";

export const metadata: Metadata = { title: "Store Admin | Shape Squad", robots: { index: false, follow: false } };

export default async function StoreAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/store/login?next=/store/admin");
  const admin = await getAdminUser();
  if (!admin) {
    return <html lang="en" className={poppins.variable}><body className="store-admin-body"><main className="wrap" style={{ paddingBlock: 56 }}><div className="auth-card"><h1>Not an admin</h1><p className="meta">This account cannot manage the store.</p><form action={logoutStoreAction}><button className="btn" type="submit">Sign out</button></form></div></main></body></html>;
  }

  return (
    <html lang="en" className={poppins.variable}>
      <body className="store-admin-body">
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}` }} />
        <div className="store-admin-top"><a className="store-admin-top-brand" href="/store/admin"><Image src="/images/logo.svg" alt="Shape Squad" width={40} height={40} priority /> <span>STORE ADMIN</span></a>
          <nav aria-label="Store admin"><a href="/store/admin">Overview</a><a href="/store/admin/products">Products</a><a href="/store/admin/orders">Orders</a><a href="/store" target="_blank">View store ↗</a></nav>
          <div className="store-admin-top-user"><span>{admin.email}</span><StoreAdminThemeToggle /><form action={logoutStoreAction}><button type="submit">Sign out</button></form></div>
        </div>
        <main className="store-admin-main">{children}</main>
      </body>
    </html>
  );
}
