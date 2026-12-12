import { seedPosts } from "@/lib/seed-data";
import { getPublicClient } from "@/lib/supabase/public";
import type { Post } from "@/lib/types";
import { mapPost } from "./mappers";

const POST_COLUMNS =
  "id, slug, title, category, blurb, short, intro, sections, content_json, cover_image_url, faqs, icon, tone, published, published_at, read_minutes";

export async function getPosts(): Promise<Post[]> {
  const supabase = getPublicClient();
  if (!supabase) return seedPosts;

  const { data, error } = await supabase
    .from("posts")
    .select(POST_COLUMNS)
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Could not load posts from Supabase; using bundled seed content.", error.message);
    return seedPosts;
  }

  return (data ?? []).map(mapPost);
}

export async function getPost(slug: string): Promise<Post | null> {
  const supabase = getPublicClient();
  if (!supabase) {
    return seedPosts.find((post) => post.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from("posts")
    .select(POST_COLUMNS)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error(`Could not load post "${slug}"; using bundled seed content.`, error.message);
    return seedPosts.find((post) => post.slug === slug) ?? null;
  }

  return data ? mapPost(data) : null;
}

export async function getPostsForAdmin(): Promise<Post[]> {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_COLUMNS)
    .order("published_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapPost);
}

export async function getPostForAdmin(id: string): Promise<Post | null> {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select(POST_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapPost(data) : null;
}
