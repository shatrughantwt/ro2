import Link from "next/link";
import { PostForm } from "@/components/admin/PostForm";

export default function NewPostPage() {
  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Write a story</h1>
          <p className="meta">Take your time. Save a draft or publish when it is ready.</p>
        </div>
        <Link className="btn ghost" href="/admin">
          Back to posts
        </Link>
      </div>
      <PostForm />
    </div>
  );
}
