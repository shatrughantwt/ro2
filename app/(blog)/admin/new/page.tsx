import Link from "next/link";
import { PostForm } from "@/components/admin/PostForm";
import { requireRole } from "@/lib/auth";
import Link from "next/link";

export default async function NewPostPage() {
  try { await requireRole("blog"); } catch { return <p className="err" role="alert">This account cannot manage blog posts.</p>; }
  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Write a story</h1>
          <p className="meta">Take your time. Save a draft or publish when it is ready.</p>
        </div>
        <Link className="btn ghost" href="/admin/posts">
          Back to posts
        </Link>
      </div>
      <PostForm />
      <p className="meta">Need a featured image? <Link href="/admin/media">Open the shared media library</Link></p>
    </div>
  );
}
