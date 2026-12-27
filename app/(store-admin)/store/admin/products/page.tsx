import Link from "next/link";
import { deleteProduct } from "@/lib/actions/products";
import { getProductsForAdmin } from "@/lib/data/products";
import { formatINR } from "@/lib/utils";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "shop")) redirect("/admin?access=denied");
  const [products, params] = await Promise.all([getProductsForAdmin(), searchParams]);
  return (
    <div className="store-admin-dashboard store-admin adm">
      <div className="store-admin-heading"><div><p className="store-admin-eyebrow">CATALOG</p><h1>Products</h1><p className="meta">{products.length} products · {products.filter((product) => product.active).length} active</p></div><Link className="btn" href="/store/admin/products/new">＋ Add product</Link></div>
      {params.error ? <p className="err" role="alert">{params.error}</p> : null}
      <section className="store-admin-panel">
        <div className="store-admin-panel-head"><div><h2>All products</h2><p className="meta">Manage pricing, sizes and storefront visibility.</p></div></div>
        <div className="store-admin-table-head"><span>PRODUCT</span><span>CATEGORY</span><span>PRICE</span><span>STATUS</span><span>ACTIONS</span></div>
        {products.length ? products.map((product) => (
          <div className="store-admin-product-row" key={product.id}>
            <div className="store-admin-product"><span className="store-admin-swatch" style={{ backgroundColor: product.color }} /><span><strong>{product.name}</strong><small>{product.audience} · {product.sizes.length ? product.sizes.join(", ") : "One size"}</small></span></div>
            <span className="store-admin-cell">{product.category}</span><strong className="store-admin-cell">{formatINR(product.price)}</strong>
            <span className={`store-admin-status${product.active ? " live" : " hidden"}`}>{product.active ? "Active" : "Hidden"}</span>
            <div className="store-admin-actions"><Link href={`/store/admin/products/edit/${product.id}`} aria-label={`Edit ${product.name}`}>Edit</Link><form action={deleteProduct}><input type="hidden" name="id" value={product.id} /><button type="submit" aria-label={`Delete ${product.name}`}>Delete</button></form></div>
          </div>
        )) : <p className="store-admin-empty">No products yet. Add your first product to get started.</p>}
      </section>
    </div>
  );
}
