import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductForAdmin } from "@/lib/data/products";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "shop")) redirect("/admin?access=denied");
  const { id } = await params;
  const product = await getProductForAdmin(id);
  if (!product) notFound();
  return <div className="store-admin-dashboard store-admin adm"><div><h1>Edit product</h1><p className="meta">Update the product details shown in your store.</p></div><ProductForm product={product} /></div>;
}
