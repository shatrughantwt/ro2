"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const safeUrl = (url: string) => { try { const parsed = new URL(url); return parsed.protocol === "https:" || parsed.protocol === "http:"; } catch { return false; } };

export async function saveGymItem(form: FormData) {
  await requireRole("gym");
  const id = value(form, "id");
  const table = value(form, "kind") === "testimonial" ? "testimonials" : "gym_media";
  const supabase = await createClient();
  let error;
  if (table === "testimonials") {
    const name = value(form, "name");
    const quote = value(form, "quote");
    const imageUrl = value(form, "image_url");
    if (!name || !quote || (imageUrl && !safeUrl(imageUrl))) redirect("/admin/gym?error=invalid");
    const payload = { name, quote, detail: value(form, "detail"), image_url: imageUrl, visible: form.get("visible") === "on", sort_order: Number(value(form, "sort_order") || 0) };
    ({ error } = id ? await supabase.from(table).update(payload).eq("id", id) : await supabase.from(table).insert(payload));
  } else {
    const title = value(form, "title");
    const url = value(form, "url");
    const mediaType = value(form, "media_type");
    if (!title || !safeUrl(url) || !["image", "video"].includes(mediaType)) redirect("/admin/gym?error=invalid");
    const payload = { title, url, media_type: mediaType, caption: value(form, "caption"), alt_text: value(form, "alt_text"), visible: form.get("visible") === "on", sort_order: Number(value(form, "sort_order") || 0) };
    ({ error } = id ? await supabase.from(table).update(payload).eq("id", id) : await supabase.from(table).insert(payload));
  }
  if (error) redirect("/admin/gym?error=save");
  revalidatePath("/"); revalidatePath("/admin/gym");
  redirect("/admin/gym?saved=1");
}

export async function deleteGymItem(form: FormData) {
  await requireRole("gym");
  const table = value(form, "kind") === "testimonial" ? "testimonials" : "gym_media";
  const id = value(form, "id");
  if (id) {
    const supabase = await createClient();
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) redirect("/admin/gym?error=delete");
  }
  revalidatePath("/"); revalidatePath("/admin/gym");
  redirect("/admin/gym");
}
