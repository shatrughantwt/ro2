"use client";

import Link from "next/link";
import { useActionState, useMemo } from "react";
import { savePost, type PostFormState } from "@/lib/actions/posts";
import type { Post, PostContentBlock } from "@/lib/types";
import { MediumEditor } from "@/components/admin/MediumEditor";
import { CardSelect } from "@/components/ui/CardSelect";
import { BlogArt } from "@/components/blog/BlogArt";

const initialState: PostFormState = {};
const ICONS = ["dumbbell", "kettle", "mat", "watch", "bowl", "tee", "bottle"];
const TONES = ["0", "1", "2", "3", "4", "5"];

function legacyContent(post?: Post): PostContentBlock[] {
  if (!post) return [];
  const blocks: PostContentBlock[] = post.intro.map((text) => ({ type: "paragraph", text: [{ text }] }));
  for (const section of post.sections) {
    blocks.push({ type: "heading", level: 2, text: [{ text: section.heading }] });
    if (section.text) blocks.push({ type: "paragraph", text: [{ text: section.text }] });
    if (section.bullets?.length) blocks.push({ type: "bulletList", items: section.bullets.map((text) => [{ text }]) });
  }
  return blocks;
}

export function PostForm({ post }: { post?: Post }) {
  const [state, formAction, pending] = useActionState(savePost, initialState);
  const content = useMemo(() => post?.contentJson?.length ? post.contentJson : legacyContent(post), [post]);

  return (
    <form className="story-editor" action={formAction}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <div className="story-editor-main">
        <label className="l story-title-label">
          <span className="sr-only">Story title</span>
          <textarea className="story-title-input" name="title" rows={1} defaultValue={post?.title ?? ""} placeholder="Story title" required />
        </label>
        <MediumEditor initialContent={content} initialCoverUrl={post?.coverImageUrl ?? ""} />
        <details className="story-extras" open={Boolean(post?.short || post?.faqs.length)}>
          <summary>Optional article details</summary>
          <div className="story-extras-grid">
            <label className="l">
              Short answer <small>Highlighted paragraph beneath the cover image.</small>
              <textarea className="field" name="short" rows={3} defaultValue={post?.short ?? ""} />
            </label>
            <label className="l">
              FAQs <small>Question on one line, answer below, blank line between FAQs.</small>
              <textarea className="field" name="faqs" rows={5} defaultValue={post?.faqs.map((faq) => `${faq.question}\n${faq.answer}`).join("\n\n") ?? ""} placeholder={"Do I need a gym membership?\nNo, these workouts work at home too."} />
            </label>
          </div>
        </details>
      </div>

      <aside className="story-editor-side">
        <div className="story-side-card">
          <h2>Story settings</h2>
          <label className="l">Category<input className="field" name="category" defaultValue={post?.category ?? ""} placeholder="Training, Nutrition, Gear..." required /></label>
          <label className="l">Card summary <small>Shown in the blog list and search results.</small><textarea className="field" name="blurb" rows={4} defaultValue={post?.blurb ?? ""} /></label>
          <CardSelect
            name="icon"
            label="Cover illustration"
            value={post?.icon ?? "dumbbell"}
            options={ICONS.map((icon) => ({
              value: icon,
              label: icon[0].toUpperCase() + icon.slice(1),
              preview: <BlogArt icon={icon} tone={0} className="admin-select-art" />,
            }))}
          />
          <CardSelect
            name="tone"
            label="Colour palette"
            value={String(post?.tone ?? 0)}
            options={TONES.map((tone) => ({
              value: tone,
              label: `Palette ${Number(tone) + 1}`,
              description: "Black and white",
              preview: <span className={`admin-palette-preview palette-${tone}`} aria-hidden="true"><i /><i /><i /></span>,
            }))}
          />
          <p className="story-current-status">Current status <strong>{post?.published ? "Published" : post ? "Draft" : "Not published"}</strong></p>
        </div>
        <div className="story-publish-card">
          <p>{post?.published ? "Your changes will update the live story." : "Save your work as a draft or publish it when ready."}</p>
          {state.error ? <p className="err" role="alert">{state.error}</p> : null}
          <button className="btn" type="submit" name="published" value="on" disabled={pending}>{pending ? "Saving…" : "Publish"}</button>
          <button className="btn ghost" type="submit" name="published" value="off" disabled={pending}>Save draft</button>
          <Link className="btn ghost" href="/admin/posts">Cancel</Link>
          {post?.published ? <Link className="story-preview-link" href={`/blog/${post.slug}`} target="_blank">Preview live story ↗</Link> : null}
        </div>
      </aside>
    </form>
  );
}
