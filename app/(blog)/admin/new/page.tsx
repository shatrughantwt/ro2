import Link from "next/link";
import { PostForm } from "@/components/admin/PostForm";

export default function NewPostPage() {
  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>New post</h1>
          <p className="meta">Published posts appear on /blog straight away.</p>
        </div>
        <Link className="btn ghost" href="/admin">
          Back to posts
        </Link>
      </div>
      <PostForm />
    </div>
  );
}
