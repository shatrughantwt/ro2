import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";

export function AdminNav({ email }: { email?: string | null }) {
  return (
    <div className="wrap">
      <nav className="adminbar" aria-label="Admin">
        <Link href="/admin">Posts</Link>
        <Link href="/admin/new">New post</Link>
        <Link href="/admin/orders">Orders</Link>
        <Link href="/admin/messages">Messages</Link>
        <Link href="/blog">View blog</Link>
        <span className="meta adminbar-email">{email}</span>
        <form action={logoutAction}>
          <button className="btn ghost sm" type="submit">
            Sign out
          </button>
        </form>
      </nav>
    </div>
  );
}
