"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/browser";
import { deleteMedia, renameMedia } from "@/lib/actions/media";
import type { MediaAsset } from "@/lib/data/media";

const categories = ["general", "gym", "blog", "shop"] as const;
const isVideo = (file: MediaAsset) => file.mimeType.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(file.name);
const displaySize = (size: number) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`;

export function MediaLibrary({ assets, status }: { assets: MediaAsset[]; status?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [uploadCategory, setUploadCategory] = useState<(typeof categories)[number]>("general");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const visible = useMemo(() => assets.filter((asset) => (category === "all" || asset.path.startsWith(`${category}/`)) && asset.name.toLowerCase().includes(query.toLowerCase())), [assets, category, query]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const supabase = getBrowserClient();
    if (!supabase) { setMessage("Supabase is not configured."); return; }
    setUploading(true); setMessage("");
    for (const file of Array.from(files)) {
      const allowed = file.type.startsWith("image/") || ["video/mp4", "video/webm", "video/quicktime"].includes(file.type);
      if (!allowed) { setMessage(`${file.name}: choose an image, MP4, WebM, or MOV file.`); continue; }
      if (file.size > 100 * 1024 * 1024) { setMessage(`${file.name}: maximum file size is 100 MB.`); continue; }
      const clean = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "upload";
      const path = `${uploadCategory}/${crypto.randomUUID()}-${clean}`;
      const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
      if (error) setMessage(error.message);
    }
    setUploading(false); router.refresh();
  }

  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setMessage("Public URL copied."); } catch { setMessage("Could not copy the URL. Open the preview and copy it from the address bar."); }
  }

  return <div className="media-library">
    <section className="media-upload-panel"><div><span className="admin-eyebrow">SHARED ASSETS</span><h2>Upload images and videos</h2><p>Public files can be reused across the gym, blog, and shop.</p></div><div className="media-upload-controls"><label>Folder<select value={uploadCategory} onChange={(event) => setUploadCategory(event.target.value as (typeof categories)[number])}>{categories.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label><label className="media-upload-button">{uploading ? "Uploading…" : "Choose files"}<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple disabled={uploading} onChange={(event) => { void upload(event.target.files); event.currentTarget.value = ""; }}/></label></div></section>
    {message ? <p className="media-notice" role="status">{message}</p> : null}
    {status ? <p className={status === "error" ? "err" : "media-notice"}>{status === "error" ? "Media action failed. Check file names and Storage permissions." : "Media updated."}</p> : null}
    <section className="media-browser"><div className="media-toolbar"><div className="media-filters"><label className="sr-only" htmlFor="media-search">Search media</label><input id="media-search" type="search" placeholder="Search files…" value={query} onChange={(event) => setQuery(event.target.value)}/><select aria-label="Filter by folder" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All folders</option>{categories.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></div><div className="media-view-toggle"><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button></div></div>
      {visible.length ? <div className={`media-assets ${view}`}>{visible.map((file) => <article className="media-asset" key={file.path}><a className="media-preview" href={file.url} target="_blank" rel="noreferrer">{isVideo(file) ? <video src={file.url} muted preload="metadata"/> : <img src={file.url} alt="" loading="lazy"/>}<span>{isVideo(file) ? "VIDEO" : "IMAGE"}</span></a><div className="media-asset-info"><strong title={file.name}>{file.name}</strong><small>{file.path.split("/")[0]} · {displaySize(file.size)}</small></div><div className="media-asset-actions"><button type="button" onClick={() => void copy(file.url)}>Copy URL</button><details><summary aria-label={`Actions for ${file.name}`}>···</summary><div><form action={renameMedia}><input type="hidden" name="path" value={file.path}/><label>New file name<input name="name" defaultValue={file.name}/></label><button type="submit">Rename</button></form><form action={deleteMedia}><input type="hidden" name="path" value={file.path}/><button className="media-delete" type="submit">Delete file</button></form></div></details></div></article>)}</div> : <div className="media-empty"><span>▧</span><strong>{query ? "No matching files" : "No media in this folder yet"}</strong><p>Upload a photo or video to make it available to your site content.</p></div>}
    </section>
  </div>;
}
