"use client";

import Link from "next/link";
import { useActionState } from "react";
import { savePost, type PostFormState } from "@/lib/actions/posts";
import type { Post } from "@/lib/types";

const initialState: PostFormState = {};

const ICONS = ["dumbbell", "kettle", "mat", "watch", "bowl", "tee", "bottle"];
const TONES = ["0", "1", "2", "3", "4", "5"];

function sectionsToText(post?: Post): string {
  if (!post) return "";
  return post.sections
    .map((section) => {
      const lines = [`## ${section.heading}`, section.text];
      for (const bullet of section.bullets ?? []) lines.push(`- ${bullet}`);
      return lines.filter(Boolean).join("\n");
    })
    .join("\n\n");
}

function faqsToText(post?: Post): string {
  if (!post) return "";
  return post.faqs.map((faq) => `${faq.question}\n${faq.answer}`).join("\n\n");
}

export function PostForm({ post }: { post?: Post }) {
  const [state, formAction, pending] = useActionState(savePost, initialState);

  return (
    <form className="formgrid" action={formAction}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}

      <label className="l full">
        Title
        <input className="field" name="title" defaultValue={post?.title ?? ""} required />
      </label>

      <label className="l">
        Category
        <input
          className="field"
          name="category"
          defaultValue={post?.category ?? ""}
          placeholder="Training, Nutrition, Gear..."
          required
        />
      </label>

      <label className="l">
        Cover illustration
        <select className="field" name="icon" defaultValue={post?.icon ?? "dumbbell"}>
          {ICONS.map((icon) => (
            <option value={icon} key={icon}>
              {icon}
            </option>
          ))}
        </select>
      </label>

      <label className="l">
        Colour palette
        <select className="field" name="tone" defaultValue={String(post?.tone ?? 0)}>
          {TONES.map((tone) => (
            <option value={tone} key={tone}>
              Palette {Number(tone) + 1}
            </option>
          ))}
        </select>
      </label>

      <label className="l">
        Status
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
          <input type="checkbox" name="published" defaultChecked={post?.published ?? true} />
          Published
        </span>
      </label>

      <label className="l full">
        Card blurb <small>Shown on the blog card and search results.</small>
        <input className="field" name="blurb" defaultValue={post?.blurb ?? ""} />
      </label>

      <label className="l full">
        Short answer <small>The highlighted paragraph under the cover image.</small>
        <textarea className="field" name="short" rows={2} defaultValue={post?.short ?? ""} />
      </label>

      <label className="l full">
        Introduction <small>One paragraph per block, separated by a blank line.</small>
        <textarea
          className="field"
          name="intro"
          rows={4}
          defaultValue={post?.intro.join("\n\n") ?? ""}
        />
      </label>

      <label className="l full">
        Article body{" "}
        <small>
          Start each section with <code>## Heading</code>. Put bullets on their own lines starting
          with <code>- </code>.
        </small>
        <textarea
          className="field"
          name="body"
          rows={14}
          defaultValue={sectionsToText(post)}
          placeholder={"## Warm up first\nFive minutes of easy movement before you lift.\n\n## Main work\n- Squat 3 sets\n- Row 3 sets"}
        />
      </label>

      <label className="l full">
        FAQs <small>Question on one line, answer below, blank line between FAQs.</small>
        <textarea
          className="field"
          name="faqs"
          rows={6}
          defaultValue={faqsToText(post)}
          placeholder={"Do I need a gym membership?\nNo, these workouts work at home too."}
        />
      </label>

      {state.error ? (
        <p className="err full" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="full" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Saving..." : post ? "Save changes" : "Publish post"}
        </button>
        <Link className="btn ghost" href="/admin">
          Cancel
        </Link>
        {post ? (
          <Link className="btn ghost" href={`/blog/${post.slug}`} target="_blank">
            View post ↗
          </Link>
        ) : null}
      </div>
    </form>
  );
}
