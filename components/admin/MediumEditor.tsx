"use client";

import { useEffect, useRef, useState } from "react";
import type { PostContentBlock, PostInline } from "@/lib/types";
import { getBrowserClient } from "@/lib/supabase/browser";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

function inlineHtml(items: PostInline[] = []): string {
  return items.map((item) => {
    let text = escapeHtml(item.text).replace(/\n/g, "<br>");
    if (item.underline) text = `<u>${text}</u>`;
    if (item.italic) text = `<em>${text}</em>`;
    if (item.bold) text = `<strong>${text}</strong>`;
    return text;
  }).join("");
}

function blocksToHtml(blocks: PostContentBlock[]): string {
  return blocks.map((block) => {
    if (block.type === "image" && block.src) return `<p><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt ?? "")}"></p>`;
    if (block.type === "bulletList" || block.type === "orderedList") {
      const tag = block.type === "bulletList" ? "ul" : "ol";
      return `<${tag}>${(block.items ?? []).map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</${tag}>`;
    }
    const tag = block.type === "heading" ? (block.level === 3 ? "h3" : "h2") : block.type === "quote" ? "blockquote" : "p";
    return `<${tag}>${inlineHtml(block.text)}</${tag}>`;
  }).join("");
}

function readInline(node: Node, marks = { bold: false, italic: false, underline: false }): PostInline[] {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ? [{ text: node.textContent, ...(marks.bold ? { bold: true } : {}), ...(marks.italic ? { italic: true } : {}), ...(marks.underline ? { underline: true } : {}) }] : [];
  }
  if (!(node instanceof HTMLElement)) return [];
  const next = {
    bold: marks.bold || node.tagName === "B" || node.tagName === "STRONG",
    italic: marks.italic || node.tagName === "I" || node.tagName === "EM",
    underline: marks.underline || node.tagName === "U",
  };
  if (node.tagName === "BR") return [{ text: "\n", ...(next.bold ? { bold: true } : {}), ...(next.italic ? { italic: true } : {}), ...(next.underline ? { underline: true } : {}) }];
  return Array.from(node.childNodes).flatMap((child) => readInline(child, next));
}

function parseEditor(editor: HTMLElement): PostContentBlock[] {
  const blocks: PostContentBlock[] = [];
  for (const node of Array.from(editor.childNodes)) {
    if (!(node instanceof HTMLElement)) {
      const text = node.textContent?.trim();
      if (text) blocks.push({ type: "paragraph", text: [{ text }] });
      continue;
    }
    const image = node.tagName === "IMG" ? node : node.querySelector("img");
    if (image instanceof HTMLImageElement) {
      const remaining = node.cloneNode(true) as HTMLElement;
      remaining.querySelectorAll("img").forEach((child) => child.remove());
      const surroundingText = readInline(remaining);
      if (surroundingText.some((part) => part.text.trim())) blocks.push({ type: "paragraph", text: surroundingText });
      blocks.push({ type: "image", src: image.src, alt: image.alt });
      continue;
    }
    if (node.tagName === "UL" || node.tagName === "OL") {
      const items = Array.from(node.children).filter((item) => item.tagName === "LI").map((item) => readInline(item));
      blocks.push({ type: node.tagName === "UL" ? "bulletList" : "orderedList", items });
      continue;
    }
    if (node.tagName === "H2" || node.tagName === "H3") {
      blocks.push({ type: "heading", level: node.tagName === "H3" ? 3 : 2, text: readInline(node) });
    } else if (node.tagName === "BLOCKQUOTE") {
      blocks.push({ type: "quote", text: readInline(node) });
    } else {
      blocks.push({ type: "paragraph", text: readInline(node) });
    }
  }
  return blocks;
}

function uploadPath(file: File): string {
  const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" } as Record<string, string>)[file.type] ?? "jpg";
  return `stories/${crypto.randomUUID()}.${extension}`;
}

export function MediumEditor({ initialContent, initialCoverUrl = "" }: { initialContent: PostContentBlock[]; initialCoverUrl?: string }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl);
  const [uploading, setUploading] = useState<"inline" | "cover" | "">("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editorRef.current) return;
    editorRef.current.innerHTML = blocksToHtml(initialContent);
    if (contentInputRef.current) contentInputRef.current.value = JSON.stringify(initialContent);
  }, [initialContent]);

  function saveSelection() {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) savedRange.current = selection.getRangeAt(0).cloneRange();
  }

  function restoreSelection() {
    if (!savedRange.current) return;
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(savedRange.current);
  }

  function syncContent() {
    if (editorRef.current && contentInputRef.current) contentInputRef.current.value = JSON.stringify(parseEditor(editorRef.current));
  }

  function format(command: string, value?: string) {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, value);
    saveSelection();
    syncContent();
  }

  async function uploadImage(file: File, kind: "inline" | "cover") {
    setError("");
    if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Choose a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Images must be 10 MB or smaller.");
      return;
    }
    const supabase = getBrowserClient();
    if (!supabase) {
      setError("Image uploads need Supabase to be configured.");
      return;
    }
    setUploading(kind);
    try {
      const mediaPath = `blog/${uploadPath(file).replace(/^stories\//, "")}`;
      const { data, error: uploadError } = await supabase.storage.from("site-media").upload(mediaPath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      const { data: publicFile } = supabase.storage.from("site-media").getPublicUrl(data.path);
      if (kind === "cover") setCoverUrl(publicFile.publicUrl);
      else {
        const editor = editorRef.current;
        if (!editor) return;
        editor.focus();
        restoreSelection();
        const selection = window.getSelection();
        if (selection?.rangeCount && editor.contains(selection.anchorNode)) {
          document.execCommand("insertImage", false, publicFile.publicUrl);
        } else {
          const paragraph = document.createElement("p");
          const image = document.createElement("img");
          image.src = publicFile.publicUrl;
          image.alt = "";
          paragraph.append(image);
          editor.append(paragraph);
        }
        saveSelection();
        syncContent();
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload this image.");
    } finally {
      setUploading("");
    }
  }

  return (
    <>
      <input ref={contentInputRef} type="hidden" name="content_json" defaultValue="[]" />
      <input type="hidden" name="cover_image_url" value={coverUrl} readOnly />
      <section className="medium-editor-wrap" aria-label="Story editor">
        <div className="medium-toolbar" role="toolbar" aria-label="Text formatting">
          <button type="button" aria-label="Bold" title="Bold" onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}><strong>B</strong></button>
          <button type="button" aria-label="Italic" title="Italic" onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}><em>I</em></button>
          <span aria-hidden="true" />
          <button type="button" aria-label="Heading" title="Heading" onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "h2")}>H</button>
          <button type="button" aria-label="Quote" title="Quote" onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "blockquote")}>❝</button>
          <button type="button" aria-label="Bullet list" title="Bullet list" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>☷</button>
          <span aria-hidden="true" />
          <button type="button" aria-label="Insert image" title="Insert image" disabled={uploading !== ""} onMouseDown={(event) => { event.preventDefault(); saveSelection(); }} onClick={() => inlineInputRef.current?.click()}>
            {uploading === "inline" ? "Uploading…" : "＋ Image"}
          </button>
          <input ref={inlineInputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void uploadImage(file, "inline");
            event.currentTarget.value = "";
          }} />
          <input ref={coverInputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void uploadImage(file, "cover");
            event.currentTarget.value = "";
          }} />
        </div>
        <div ref={editorRef} className="medium-editor-content" contentEditable suppressContentEditableWarning role="textbox" aria-label="Story body" aria-multiline="true" data-placeholder="Tell your story…" onInput={syncContent} onKeyUp={saveSelection} onMouseUp={saveSelection} />
      </section>
      <label className="l story-cover-upload">
        Cover image <small>Optional. JPG, PNG, WebP, or GIF, up to 10 MB.</small>
        {coverUrl ? <img src={coverUrl} alt="Selected story cover" /> : null}
        <button className="btn ghost sm" type="button" disabled={uploading !== ""} onClick={() => coverInputRef.current?.click()}>{uploading === "cover" ? "Uploading…" : coverUrl ? "Replace cover image" : "Upload cover image"}</button>
      </label>
      {error ? <p className="err medium-editor-error" role="alert">{error}</p> : null}
    </>
  );
}
