import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type AdminProfile = {
  is_admin: boolean;
  full_name: string | null;
  email: string | null;
  role: "super_admin" | "blog_editor" | "shop_manager" | "gym_editor";
  active: boolean;
};
export type AdminRole = AdminProfile["role"];
export function canManageRole(role: AdminRole, scope: "gym" | "blog" | "shop" | "super_admin"): boolean {
  return role === "super_admin" || (scope !== "super_admin" && role === ({ gym: "gym_editor", blog: "blog_editor", shop: "shop_manager" } as const)[scope]);
}

export type AdminUser = User & { profile: AdminProfile };

export async function getSessionUser(): Promise<User | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("is_admin, full_name, email, role, active")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data?.active || !data?.role) return null;
  return { ...user, profile: { ...data, is_admin: Boolean(data.is_admin), role: data.role, active: Boolean(data.active) } as AdminProfile };
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) throw new Error("Only Shape Squad admins can perform this action.");
  return admin;
}

export async function requireRole(scope: "gym" | "blog" | "shop" | "super_admin"): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (!canManageRole(admin.profile.role, scope)) throw new Error("Your admin role does not have permission for this section.");
  return admin;
}
