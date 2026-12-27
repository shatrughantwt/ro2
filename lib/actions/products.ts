"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

export type ProductFormState = { error?: string };

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  try { await requireRole("shop"); } catch { return { error: "Your admin role cannot manage products." }; }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const garment = String(formData.get("garment") ?? "").trim();
  const color = String(formData.get("color") ?? "").trim();
  const audience = String(formData.get("audience") ?? "");
  const price = Number(formData.get("price"));
  const compareAtValue = String(formData.get("compare_at") ?? "").trim();
  const compareAt = compareAtValue ? Number(compareAtValue) : null;
  const sizes = [...new Set(String(formData.get("sizes") ?? "").split(",").map((size) => size.trim()).filter(Boolean))];
  const sortOrder = Number(formData.get("sort_order") ?? 0);
  const active = formData.get("active") === "on";

  if (!name || !category || !garment || !color) return { error: "Fill in the name, category, garment and color." };
  if (!Number.isInteger(price) || price <= 0) return { error: "Price must be a positive whole number in rupees." };
  if (compareAt !== null && (!Number.isInteger(compareAt) || compareAt <= 0)) return { error: "Compare-at price must be a positive whole number." };
  if (!["Men", "Women", "Unisex"].includes(audience)) return { error: "Choose a valid audience." };

  const supabase = await createClient();
  const payload = {
    name, slug: slugify(name) || `product-${Date.now().toString(36)}`, category,
    audience, garment, color, price, compare_at: compareAt, sizes, sort_order: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0, active,
  };
  const result = id
    ? await supabase.from("products").update(payload).eq("id", id)
    : await supabase.from("products").insert(payload);
  if (result.error) return { error: result.error.message.includes("products_slug_key") ? "A product with this name already exists." : result.error.message };

  revalidatePath("/store");
  revalidatePath("/store/admin/products");
  revalidatePath("/store/admin");
  redirect("/store/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireRole("shop");
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/store/admin/products");
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  revalidatePath("/store");
  revalidatePath("/store/admin/products");
  revalidatePath("/store/admin");
  if (error) redirect(`/store/admin/products?error=${encodeURIComponent(error.message)}`);
  redirect("/store/admin/products");
}
