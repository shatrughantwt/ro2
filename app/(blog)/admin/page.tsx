import Link from "next/link";
import { getGymMedia, getTestimonials } from "@/lib/data/gym";
import { getMessageStats, getMessages } from "@/lib/data/messages";
import { getOrderStats, getOrders } from "@/lib/data/orders";
import { getPostsForAdmin } from "@/lib/data/posts";
import { getProductsForAdmin } from "@/lib/data/products";
import { formatDateTime } from "@/lib/utils";
import { canManageRole, getAdminUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ access?: string }> }) {
  const params = await searchParams;
  const admin = await getAdminUser();
  if (!admin) return null;
  const canGym = canManageRole(admin.profile.role, "gym");
  const canBlog = canManageRole(admin.profile.role, "blog");
  const canShop = canManageRole(admin.profile.role, "shop");
  const [postsResult, messagesResult, ordersResult, productsResult, mediaResult, testimonialsResult, recentOrdersResult, recentMessagesResult] = await Promise.allSettled([
    canBlog ? getPostsForAdmin() : Promise.resolve([]), canGym ? getMessageStats() : Promise.resolve({ new: 0, total: 0 }), canShop ? getOrderStats() : Promise.resolve({ new: 0, total: 0 }), canShop ? getProductsForAdmin() : Promise.resolve([]), canGym ? getGymMedia(true) : Promise.resolve([]), canGym ? getTestimonials(true) : Promise.resolve([]), canShop ? getOrders() : Promise.resolve([]), canGym ? getMessages() : Promise.resolve([]),
  ]);
  const posts = postsResult.status === "fulfilled" ? postsResult.value : [];
  const messages = messagesResult.status === "fulfilled" ? messagesResult.value : { new: 0, total: 0 };
  const orders = ordersResult.status === "fulfilled" ? ordersResult.value : { new: 0, total: 0 };
  const products = productsResult.status === "fulfilled" ? productsResult.value : [];
  const media = mediaResult.status === "fulfilled" ? mediaResult.value : [];
  const testimonials = testimonialsResult.status === "fulfilled" ? testimonialsResult.value : [];
  const recentOrders = recentOrdersResult.status === "fulfilled" ? recentOrdersResult.value.slice(0, 5) : [];
  const recentMessages = recentMessagesResult.status === "fulfilled" ? recentMessagesResult.value.slice(0, 5) : [];
  const hasErrors = [postsResult, messagesResult, ordersResult, productsResult, mediaResult, testimonialsResult].some((result) => result.status === "rejected");
  const activity = [
    ...recentOrders.map((order) => ({ id: order.id, title: `Order ${order.reference}`, detail: `${order.customerName} · ${order.status}`, href: "/store/admin/orders", at: order.createdAt, kind: "Order" })),
    ...recentMessages.map((message) => ({ id: message.id, title: `Enquiry from ${message.name}`, detail: `${message.interest || "General enquiry"} · ${message.status}`, href: "/admin/messages", at: message.createdAt, kind: "Enquiry" })),
    ...posts.slice(0, 5).map((post) => ({ id: post.id, title: post.title, detail: post.published ? "Published story" : "Draft story", href: `/admin/edit/${post.id}`, at: post.publishedAt, kind: "Blog" })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 6);

  return <div className="adm central-dashboard">
    <header className="central-dashboard-heading"><div><span className="admin-eyebrow">SHAPE SQUAD · CONTROL ROOM</span><p className="meta">Manage your gym, stories, and shop from one place.</p></div><Link className="btn" href="/" target="_blank">View website ↗</Link></header>
    {params.access === "denied" ? <p className="err" role="alert">Your account does not have permission for that workspace.</p> : null}
    {hasErrors ? <p className="meta" role="status">Some counts could not load. Check the database connection and migrations.</p> : null}
    <section className="central-metrics" aria-label="Site overview">
      <Link href="/admin/gym" className="central-metric"><span>Gym media</span><strong>{media.length}</strong><small>{testimonials.length} testimonials · Manage →</small></Link>
      <Link href="/admin/posts" className="central-metric"><span>Blog stories</span><strong>{posts.length}</strong><small>{posts.filter((post) => post.published).length} published · Manage →</small></Link>
      <Link href="/admin/messages" className="central-metric"><span>New enquiries</span><strong>{messages.new}</strong><small>{messages.total} total · Review →</small></Link>
      <Link href="/store/admin/products" className="central-metric"><span>Shop products</span><strong>{products.length}</strong><small>{products.filter((product) => product.active).length} active · Manage →</small></Link>
      <Link href="/store/admin/orders" className="central-metric"><span>New orders</span><strong>{orders.new}</strong><small>{orders.total} total · Review →</small></Link>
    </section>
    <section className="central-modules"><div className="central-section-heading"><div><span className="admin-eyebrow">WORKSPACES</span><h2>Choose what to manage</h2></div></div>
      <div className="central-module-grid">
        {canGym ? <Link href="/admin/gym" className="central-module"><span className="central-module-icon">◉</span><div><h3>Gym website</h3><p>Facility photos, videos, and member testimonials.</p></div><b>Open →</b></Link> : null}
        {canBlog ? <Link href="/admin/posts" className="central-module"><span className="central-module-icon">▤</span><div><h3>Blog</h3><p>Write, edit, and publish training and nutrition stories.</p></div><b>Open →</b></Link> : null}
        {canGym ? <Link href="/admin/messages" className="central-module"><span className="central-module-icon">✉</span><div><h3>Enquiries</h3><p>Review membership and contact form messages.</p></div><b>Open →</b></Link> : null}
        {canShop ? <Link href="/store/admin/products" className="central-module"><span className="central-module-icon">◫</span><div><h3>Shop catalog</h3><p>Update products, prices, sizes, and visibility.</p></div><b>Open →</b></Link> : null}
        {canShop ? <Link href="/store/admin/orders" className="central-module"><span className="central-module-icon">▣</span><div><h3>Shop orders</h3><p>Review customer requests and update their status.</p></div><b>Open →</b></Link> : null}
      </div>
    </section>
    <section className="central-panel central-quick-actions"><div className="central-panel-heading"><div><span className="admin-eyebrow">SHORTCUTS</span><h2>Quick actions</h2></div></div><div>{canGym ? <Link href="/admin/media">Upload media</Link> : null}{canBlog ? <Link href="/admin/new">Write a story</Link> : null}{canShop ? <Link href="/store/admin/products/new">Add a product</Link> : null}</div></section>
    <section className="central-lower-grid"><div className="central-panel"><div className="central-panel-heading"><div><span className="admin-eyebrow">LATEST</span><h2>Recent activity</h2></div><Link href="/admin/messages">View enquiries →</Link></div>{activity.length ? <div className="central-activity-list">{activity.map((item) => <Link href={item.href} className="central-activity-row" key={`${item.kind}-${item.id}`}><span className="central-activity-dot">{item.kind === "Order" ? "▣" : item.kind === "Blog" ? "▤" : "✉"}</span><span className="central-activity-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><time>{formatDateTime(item.at)}</time></Link>)}</div> : <p className="central-empty">No recent activity to show.</p>}</div>
      <div className="central-panel"><div className="central-panel-heading"><div><span className="admin-eyebrow">HEALTH</span><h2>Application status</h2></div><span className="central-app-count">3 apps</span></div><div className="central-status-list">{[{ name: "Gym website", href: "/admin/gym", allowed: canGym, ready: canGym && mediaResult.status === "fulfilled" && testimonialsResult.status === "fulfilled", note: `${media.length} media · ${testimonials.length} testimonials` }, { name: "Blog", href: "/admin/posts", allowed: canBlog, ready: canBlog && postsResult.status === "fulfilled", note: `${posts.length} stories` }, { name: "Shop", href: "/store/admin", allowed: canShop, ready: canShop && productsResult.status === "fulfilled" && ordersResult.status === "fulfilled", note: `${products.length} products · ${orders.total} orders` }].map((app) => <Link href={app.href} key={app.name} className="central-status-row"><span className={`central-status-indicator ${app.ready ? "ready" : "issue"}`} /><span><strong>{app.name}</strong><small>{app.allowed ? app.note : "Not included in your role"}</small></span><b className={!app.allowed ? "restricted" : ""}>{!app.allowed ? "Restricted" : app.ready ? "Connected" : "Check setup"}</b></Link>)}</div></div>
    </section>
  </div>;
}
