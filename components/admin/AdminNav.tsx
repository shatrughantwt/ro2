import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";

export function AdminNav({ email }: { email?: string | null }) {
  return (
    <div className="wrap admin-nav-wrap">
      <nav className="adminbar" aria-label="Admin options">
        <details className="admin-menu">
          <summary aria-label="Open admin menu" title="Admin menu">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /></svg>
          </summary>
          <div className="admin-menu-panel">
            <span className="admin-menu-email">{email}</span>
            <div className="admin-menu-divider" />
            <Link href="/admin">Posts</Link>
            <Link href="/admin/new">Write a story</Link>
            <Link href="/admin/messages">Messages</Link>
            <Link href="/blog" target="_blank">View blog ↗</Link>
            <div className="admin-menu-divider" />
            <form action={logoutAction}>
              <button type="submit">Sign out</button>
            </form>
          </div>
        </details>
      </nav>
    </div>
  );
}
