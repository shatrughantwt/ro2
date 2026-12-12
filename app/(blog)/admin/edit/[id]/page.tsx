import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/PostForm";
import { getPostForAdmin } from "@/lib/data/posts";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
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
        <Link className="btn ghost" href="/admin">
          Back to posts
        </Link>
      </div>
      <PostForm post={post} />
    </div>
  );
}
