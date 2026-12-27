"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Faq, PostContentBlock, PostInline, PostSection } from "@/lib/types";
import { readingMinutes, slugify } from "@/lib/utils";
import { SUPABASE_URL } from "@/lib/supabase/config";

export type PostFormState = { error?: string };

const ICONS = ["dumbbell", "kettle", "mat", "watch", "bowl", "tee", "bottle"];

function parseFaqs(value: string): Faq[] {
  return value
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length >= 2)
    .map((lines) => ({ question: lines[0], answer: lines.slice(1).join(" ") }));
}

function allowedBlogImageUrl(value: string): boolean {
  const base = SUPABASE_URL.replace(/\/$/, "");
  const roots = [`${base}/storage/v1/object/public/site-media/blog/`, `${base}/storage/v1/object/public/blog-images/stories/`];
  return Boolean(base) && roots.some((root) => new RegExp(`^${root.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-f0-9-]+\\.(jpg|png|webp|gif)$`).test(value));
}

function parseRichContent(value: string): PostContentBlock[] | null {
  if (value.length > 1_000_000) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(value || "[]");
  } catch {
    return null;
  }
  if (!Array.isArray(raw) || raw.length > 300) return null;

  const inline = (items: unknown): PostInline[] | null => {
    if (!Array.isArray(items) || items.length > 3000) return null;
    const result: PostInline[] = [];
    for (const item of items) {
      if (!item || typeof item !== "object") return null;
      const part = item as Record<string, unknown>;
      if (typeof part.text !== "string" || part.text.length > 100_000) return null;
      result.push({
        text: part.text,
        ...(part.bold === true ? { bold: true } : {}),
        ...(part.italic === true ? { italic: true } : {}),
        ...(part.underline === true ? { underline: true } : {}),
      });
    }
    return result;
  };

  const blocks: PostContentBlock[] = [];
  for (const block of raw) {
    if (!block || typeof block !== "object") return null;
    const record = block as Record<string, unknown>;
    if (["paragraph", "heading", "quote"].includes(String(record.type))) {
      const text = inline(record.text);
      if (!text) return null;
      blocks.push({
        type: record.type as "paragraph" | "heading" | "quote",
        text,
        ...(record.type === "heading" ? { level: record.level === 3 ? 3 : 2 } : {}),
      });
    } else if (record.type === "bulletList" || record.type === "orderedList") {
      if (!Array.isArray(record.items) || record.items.length > 300) return null;
      const items = record.items.map((item: unknown) => inline(item));
      if (items.some((item: PostInline[] | null) => !item)) return null;
      blocks.push({ type: record.type, items: items as PostInline[][] });
    } else if (record.type === "image") {
      if (typeof record.src !== "string" || !allowedBlogImageUrl(record.src)) return null;
      blocks.push({ type: "image", src: record.src, alt: typeof record.alt === "string" ? record.alt.slice(0, 500) : "" });
    } else {
      return null;
    }
  }
  return blocks;
}

function contentText(blocks: PostContentBlock[]): string {
  return blocks.map((block) => {
    if (block.type === "image") return "";
    if (block.items) return block.items.map((item) => item.map((part) => part.text).join("")).join(" ");
    return block.text?.map((part) => part.text).join("") ?? "";
  }).join(" ");
}

async function uniqueSlug(base: string): Promise<string> {
  const supabase = await createClient();
  const root = slugify(base) || `post-${Date.now().toString(36)}`;
  let slug = root;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const { data } = await supabase.from("posts").select("id").eq("slug", slug).maybeSingle();
    if (!data) return slug;
    slug = `${root}-${attempt + 2}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function savePost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  try {
    await requireRole("blog");
  } catch {
    return { error: "Only Shape Squad admins can save posts." };
  }

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const blurb = String(formData.get("blurb") ?? "").trim();
  const short = String(formData.get("short") ?? "").trim();
  const icon = String(formData.get("icon") ?? "dumbbell");
  const tone = Number(formData.get("tone") ?? 0);
  const published = formData.get("published") === "on";
  const coverImageUrl = String(formData.get("cover_image_url") ?? "").trim();

  if (!title || !category) return { error: "Add a title and a category." };
  if (coverImageUrl && !allowedBlogImageUrl(coverImageUrl)) return { error: "The cover image URL is not a valid uploaded blog image." };

  const content = parseRichContent(String(formData.get("content_json") ?? "[]"));
  if (!content) return { error: "The story contains invalid content. Please review it and try again." };
  const faqs = parseFaqs(String(formData.get("faqs") ?? ""));
  if (!contentText(content).trim() && !content.some((block) => block.type === "image")) return { error: "Write some text or add an image to your story." };

  const payload = {
    title,
    category,
    blurb: blurb || short.slice(0, 110),
    short,
    intro: [],
    sections: [] as PostSection[],
    content_json: content,
    cover_image_url: coverImageUrl,
    faqs,
    icon: ICONS.includes(icon) ? icon : "dumbbell",
    tone: Math.min(5, Math.max(0, Math.trunc(tone) || 0)),
    published,
    read_minutes: readingMinutes([short, contentText(content), faqs]),
  };

  const supabase = await createClient();

  try {
    let slug: string;
    if (id) {
      const { data: existing, error: readError } = await supabase
        .from("posts")
        .select("slug")
        .eq("id", id)
        .maybeSingle();
      if (readError) return { error: readError.message };
      if (!existing) return { error: "That post no longer exists." };
      slug = existing.slug;

      const { error } = await supabase.from("posts").update(payload).eq("id", id);
      if (error) return { error: error.message };
    } else {
      slug = await uniqueSlug(title);
      const { error } = await supabase.from("posts").insert({
        ...payload,
        slug,
        published_at: new Date().toISOString(),
      });
      if (error) return { error: error.message };
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/posts");
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save the post." };
  }

  redirect("/admin/posts");
}

export async function deletePost(formData: FormData) {
  await requireRole("blog");
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/posts");

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  revalidatePath("/blog");
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  if (error) redirect(`/admin/posts?error=${encodeURIComponent(error.message)}`);
  redirect("/admin/posts");
}
