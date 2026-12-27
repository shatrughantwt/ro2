import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { PostForm } from "@/components/admin/PostForm";
import { getPostForAdmin } from "@/lib/data/posts";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  try { await requireRole("blog"); } catch { return <p className="err" role="alert">This account cannot manage blog posts.</p>; }
  const { id } = await params;
  const post = await getPostForAdmin(id);
  if (!post) notFound();

  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Edit story</h1>
          <p className="meta">Update your story, then save a draft or publish your changes.</p>
        </div>
        <Link className="btn ghost" href="/admin/posts">
          Back to posts
        </Link>
      </div>
      <PostForm post={post} />
    </div>
  );
}
