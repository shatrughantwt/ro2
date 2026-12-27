import type { Metadata } from "next";
import { poppins } from "@/lib/fonts";
import "../(blog)/blog.css";
import "../card-select.css";
import "../(blog)/admin/admin.css";

export const metadata: Metadata = { title: "Shape Squad Admin", robots: { index: false, follow: false } };

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={poppins.variable}><body className="central-auth-body">{children}</body></html>;
}
