"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Faq, PostSection } from "@/lib/types";
import { readingMinutes, slugify } from "@/lib/utils";

export type PostFormState = { error?: string };

const ICONS = ["dumbbell", "kettle", "mat", "watch", "bowl", "tee", "bottle"];

function parseSections(value: string): { sections: PostSection[]; bad: boolean } {
  const sections: Array<{ heading: string; text: string; bullets: string[] }> = [];
  let current: { heading: string; text: string; bullets: string[] } | null = null;
  let bad = false;

  for (const raw of value.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3).trim(), text: "", bullets: [] };
      sections.push(current);
      continue;
    }
    if (!current) {
      bad = true;
      continue;
    }
    if (line.startsWith("- ")) current.bullets.push(line.slice(2).trim());
    else current.text += (current.text ? " " : "") + line;
  }

  return {
    bad,
    sections: sections.map((section) =>
      section.bullets.length
        ? { heading: section.heading, text: section.text, bullets: section.bullets }
        : { heading: section.heading, text: section.text },
    ),
  };
}

function parseFaqs(value: string): Faq[] {
  return value
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length >= 2)
    .map((lines) => ({ question: lines[0], answer: lines.slice(1).join(" ") }));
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
    await requireAdmin();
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

  if (!title || !category) return { error: "Add a title and a category." };

  const parsed = parseSections(String(formData.get("body") ?? ""));
  if (parsed.bad) {
    return { error: "Text before the first section needs a ## heading line above it." };
  }

  const intro = String(formData.get("intro") ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
  const faqs = parseFaqs(String(formData.get("faqs") ?? ""));

  if (!parsed.sections.length && !intro.length) {
    return { error: "Write an introduction or at least one section." };
  }

  const payload = {
    title,
    category,
    blurb: blurb || short.slice(0, 110),
    short,
    intro,
    sections: parsed.sections,
    faqs,
    icon: ICONS.includes(icon) ? icon : "dumbbell",
    tone: Math.min(5, Math.max(0, Math.trunc(tone) || 0)),
    published,
    read_minutes: readingMinutes([short, intro, parsed.sections, faqs]),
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
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save the post." };
  }

  redirect("/admin");
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin");

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  revalidatePath("/blog");
  revalidatePath("/admin");
  if (error) redirect(`/admin?error=${encodeURIComponent(error.message)}`);
  redirect("/admin");
}
