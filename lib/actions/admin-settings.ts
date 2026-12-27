"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function saveAdminProfile(form: FormData) {
  const admin = await requireAdmin();
  const fullName = String(form.get("full_name") ?? "").trim();
  if (!fullName || fullName.length > 100) redirect("/admin/settings?error=name");
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", admin.id);
  if (error) redirect("/admin/settings?error=profile");
  await supabase.auth.updateUser({ data: { full_name: fullName } });
  revalidatePath("/admin"); revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=profile");
}

export async function updateAdminPassword(form: FormData) {
  await requireAdmin();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm_password") ?? "");
  if (password.length < 10) redirect("/admin/settings?error=password_length");
  if (password !== confirm) redirect("/admin/settings?error=password_match");
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/admin/settings?error=password");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=password");
}
