"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function renameMedia(form: FormData) {
  await requireAdmin();
  const oldPath = String(form.get("path") ?? "");
  const nextName = String(form.get("name") ?? "").trim().replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!/^(general|gym|blog|shop)\/[a-zA-Z0-9._-]+$/.test(oldPath) || !nextName) redirect("/admin/media?error=invalid");
  const folder = oldPath.split("/")[0];
  const supabase = await createClient();
  const { error } = await supabase.storage.from("site-media").move(oldPath, `${folder}/${nextName}`);
  if (error) redirect("/admin/media?error=rename");
  revalidatePath("/admin/media"); revalidatePath("/admin/gym"); revalidatePath("/");
  redirect("/admin/media?saved=renamed");
}

export async function deleteMedia(form: FormData) {
  await requireAdmin();
  const path = String(form.get("path") ?? "");
  if (!/^(general|gym|blog|shop)\/[a-zA-Z0-9._-]+$/.test(path)) redirect("/admin/media?error=invalid");
  const supabase = await createClient();
  const { error } = await supabase.storage.from("site-media").remove([path]);
  if (error) redirect("/admin/media?error=delete");
  revalidatePath("/admin/media"); revalidatePath("/admin/gym"); revalidatePath("/");
  redirect("/admin/media?saved=deleted");
}
