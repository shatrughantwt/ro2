import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function NewProductPage() {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "shop")) redirect("/admin?access=denied");
  return <div className="store-admin-dashboard store-admin adm"><div><h1>Add product</h1><p className="meta">Product details appear on the store once visible.</p></div><ProductForm /></div>;
}
