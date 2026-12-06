import Link from "next/link";
import { deletePost } from "@/lib/actions/posts";
import { getPostsForAdmin } from "@/lib/data/posts";
import { getMessageStats } from "@/lib/data/messages";
import { getOrderStats } from "@/lib/data/orders";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  let posts = null;
  let orders = null;
  let messages = null;
  let loadError = "";

  try {
    [posts, orders, messages] = await Promise.all([
      getPostsForAdmin(),
      getOrderStats(),
      getMessageStats(),
    ]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Could not load the dashboard.";
  }

  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Blog posts</h1>
          <p className="meta">Write, edit and publish articles for the Shape Squad blog.</p>
        </div>
        <Link className="btn" href="/admin/new">
          New post
        </Link>
      </div>

      {params.error ? (
        <p className="err" role="alert">
          {params.error}
        </p>
      ) : null}
      {loadError ? (
        <p className="err" role="alert">
          {loadError}
        </p>
      ) : null}

      <div className="stat-grid">
        <Link className="stat-card" href="/admin">
          <span>Posts</span>
          <strong>{posts?.length ?? 0}</strong>
        </Link>
        <Link className="stat-card" href="/admin/orders">
          <span>New orders</span>
          <strong>{orders?.new ?? 0}</strong>
          <small>{orders?.total ?? 0} total</small>
        </Link>
        <Link className="stat-card" href="/admin/messages">
          <span>New messages</span>
          <strong>{messages?.new ?? 0}</strong>
          <small>{messages?.total ?? 0} total</small>
        </Link>
      </div>

      <div className="rows">
        {posts?.length ? (
          posts.map((post) => (
            <div className="rowitem" key={post.id}>
              <div className="t">
                <strong>{post.title}</strong>
                <span className="meta">
                  {post.category} · {formatDate(post.publishedAt)} ·{" "}
                  {post.published ? "Published" : "Draft"}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link className="btn ghost sm" href={`/blog/${post.slug}`}>
                  View
                </Link>
                <Link className="btn ghost sm" href={`/admin/edit/${post.id}`}>
                  Edit
                </Link>
                <form action={deletePost}>
                  <input type="hidden" name="id" value={post.id} />
                  <button className="btn ghost sm" type="submit">
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))
        ) : (
          <p className="rowitem">No posts yet. Write your first article.</p>
        )}
      </div>
    </div>
  );
}
