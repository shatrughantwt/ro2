import Link from "next/link";
import { getProductsForAdmin } from "@/lib/data/products";
import { getOrderStats } from "@/lib/data/orders";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function StoreAdminDashboardPage() {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "shop")) redirect("/admin?access=denied");
  const [products, orders] = await Promise.all([getProductsForAdmin(), getOrderStats()]);
  const activeProducts = products.filter((product) => product.active).length;
  return (
    <div className="store-admin-dashboard">
      <div className="store-admin-heading"><div><p className="store-admin-eyebrow">SHAPE SQUAD STORE</p><h1>Overview</h1><p className="meta">A quick look at your products and orders.</p></div><Link className="btn" href="/store/admin/products/new">＋ Add product</Link></div>
      <div className="store-dashboard-stats">
        <Link className="store-dashboard-stat" href="/store/admin/products"><span>Total products</span><strong>{products.length}</strong><small>Manage your catalog →</small></Link>
        <Link className="store-dashboard-stat" href="/store/admin/products"><span>Active products</span><strong>{activeProducts}</strong><small>Visible in storefront</small></Link>
        <Link className="store-dashboard-stat" href="/store/admin/products"><span>Hidden products</span><strong>{products.length - activeProducts}</strong><small>Not shown to shoppers</small></Link>
        <Link className="store-dashboard-stat" href="/store/admin/orders"><span>New orders</span><strong>{orders.new}</strong><small>{orders.total} orders total →</small></Link>
      </div>
      <div className="store-admin-shortcuts"><Link href="/store/admin/products"><span>◫</span><strong>Manage products</strong><small>Edit prices, sizes and visibility</small><b>→</b></Link><Link href="/store/admin/orders"><span>▤</span><strong>Manage orders</strong><small>Review and update order status</small><b>→</b></Link></div>
    </div>
  );
}
