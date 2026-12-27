import { getPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export type GymMedia = { id: string; title: string; caption: string; mediaType: "image" | "video"; url: string; altText: string; visible: boolean; sortOrder: number };
export type Testimonial = { id: string; name: string; quote: string; detail: string; imageUrl: string; visible: boolean; sortOrder: number };

const mapMedia = (row: Record<string, unknown>): GymMedia => ({ id: String(row.id), title: String(row.title), caption: String(row.caption ?? ""), mediaType: row.media_type === "video" ? "video" : "image", url: String(row.url), altText: String(row.alt_text ?? ""), visible: Boolean(row.visible), sortOrder: Number(row.sort_order ?? 0) });
const mapTestimonial = (row: Record<string, unknown>): Testimonial => ({ id: String(row.id), name: String(row.name), quote: String(row.quote), detail: String(row.detail ?? ""), imageUrl: String(row.image_url ?? ""), visible: Boolean(row.visible), sortOrder: Number(row.sort_order ?? 0) });

export async function getGymMedia(admin = false): Promise<GymMedia[]> {
  const supabase = admin ? await createClient() : getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("gym_media").select("id,title,caption,media_type,url,alt_text,visible,sort_order").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapMedia);
}

export async function getTestimonials(admin = false): Promise<Testimonial[]> {
  const supabase = admin ? await createClient() : getPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("testimonials").select("id,name,quote,detail,image_url,visible,sort_order").order("sort_order").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapTestimonial);
}
