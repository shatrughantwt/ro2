"use server";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { SUPABASE_URL } from "@/lib/supabase/config";

const ROLES = ["super_admin", "blog_editor", "shop_manager", "gym_editor"] as const;
type Role = (typeof ROLES)[number];

function getServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createSupabaseClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function inviteAdmin(form: FormData) {
  await requireRole("super_admin");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("full_name") ?? "").trim();
  const role = String(form.get("role") ?? "") as Role;
  if (!email.includes("@") || !name || !ROLES.includes(role)) redirect("/admin/users?error=invalid");
  const service = getServiceClient();
  if (!service) redirect("/admin/users?error=service_key");
  const { data, error } = await service.auth.admin.inviteUserByEmail(email, { data: { full_name: name } });
  if (error || !data.user) redirect("/admin/users?error=invite");
  const { error: profileError } = await service.from("profiles").update({ full_name: name, email, role, active: true, is_admin: role === "super_admin" }).eq("id", data.user.id);
  if (profileError) redirect("/admin/users?error=profile");
  revalidatePath("/admin/users"); revalidatePath("/admin");
  redirect("/admin/users?invited=1");
}

export async function updateAdminAccess(form: FormData) {
  const current = await requireRole("super_admin");
  const id = String(form.get("id") ?? "");
  const role = String(form.get("role") ?? "") as Role;
  const active = form.get("active") === "on";
  if (!id || !ROLES.includes(role)) redirect("/admin/users?error=invalid");
  if (id === current.id && (role !== "super_admin" || !active)) redirect("/admin/users?error=self");
  const service = getServiceClient();
  if (!service) redirect("/admin/users?error=service_key");
  if (role !== "super_admin" || !active) {
    const { count, error } = await service.from("profiles").select("id", { count: "exact", head: true }).eq("role", "super_admin").eq("active", true);
    if (error) redirect("/admin/users?error=save");
    if ((count ?? 0) <= 1) redirect("/admin/users?error=last_super");
  }
  const { error } = await service.from("profiles").update({ role, active, is_admin: role === "super_admin" }).eq("id", id);
  if (error) redirect("/admin/users?error=save");
  revalidatePath("/admin/users"); revalidatePath("/admin");
  redirect("/admin/users?saved=1");
}
