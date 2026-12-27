import Link from "next/link";
import { deletePost } from "@/lib/actions/posts";
import { getPostsForAdmin } from "@/lib/data/posts";
import { getMessageStats } from "@/lib/data/messages";
import { formatDate } from "@/lib/utils";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type SearchParams = { error?: string; status?: string; q?: string };

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "blog")) redirect("/admin?access=denied");
  const params = await searchParams;
  const status = params.status === "published" || params.status === "draft" ? params.status : "all";
  const query = (params.q ?? "").trim();

  let posts = null;
  let messages = null;
  let loadError = "";

  try {
    [posts, messages] = await Promise.all([getPostsForAdmin(), getMessageStats()]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Could not load the dashboard.";
  }

  const allPosts = posts ?? [];
  const publishedCount = allPosts.filter((post) => post.published).length;
  const draftCount = allPosts.length - publishedCount;
  const needle = query.toLowerCase();
  const visiblePosts = allPosts.filter((post) => {
    if (status === "published" && !post.published) return false;
    if (status === "draft" && post.published) return false;
    return !needle || `${post.title} ${post.category} ${post.blurb}`.toLowerCase().includes(needle);
  });

  const tabHref = (nextStatus: string) => {
    const search = new URLSearchParams();
    if (nextStatus !== "all") search.set("status", nextStatus);
    if (query) search.set("q", query);
    const suffix = search.toString();
    return `/admin/posts${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="adm stories-admin">
      <div className="stories-heading">
        <div>
          <span className="admin-eyebrow">SHAPE SQUAD · PUBLICATION</span>
          <h1>Stories</h1>
          <p className="meta">Your ideas, guides, and updates in one place.</p>
        </div>
        <Link className="btn" href="/admin/new">Write a story <span aria-hidden="true">↗</span></Link>
      </div>

      {params.error ? <p className="err" role="alert">{params.error}</p> : null}
      {loadError ? <p className="err" role="alert">{loadError}</p> : null}

      <div className="stories-summary">
        <Link className="stat-card" href="/admin/gym"><span>Gym content</span><strong>↗</strong><small>Photos, videos & testimonials</small></Link>
        <Link className="stat-card" href="/admin/posts"><span>All stories</span><strong>{allPosts.length}</strong></Link>
        <Link className="stat-card" href="/admin/posts?status=published"><span>Published</span><strong>{publishedCount}</strong></Link>
        <Link className="stat-card" href="/admin/posts?status=draft"><span>Drafts</span><strong>{draftCount}</strong></Link>
        <Link className="stat-card" href="/admin/messages"><span>New messages</span><strong>{messages?.new ?? 0}</strong><small>{messages?.total ?? 0} total</small></Link>
      </div>

      <section className="stories-panel" aria-label="Your stories">
        <div className="stories-toolbar">
          <nav className="stories-tabs" aria-label="Filter stories">
            {(["all", "published", "draft"] as const).map((tab) => (
              <Link key={tab} href={tabHref(tab)} aria-current={status === tab ? "page" : undefined}>
                {tab === "all" ? "All" : tab === "published" ? "Published" : "Drafts"}
                <span>{tab === "all" ? allPosts.length : tab === "published" ? publishedCount : draftCount}</span>
              </Link>
            ))}
          </nav>
          <form className="stories-search" action="/admin/posts" role="search">
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            <label className="sr-only" htmlFor="story-search">Search stories</label>
            <input id="story-search" className="field" type="search" name="q" placeholder="Search stories" defaultValue={query} />
            <button className="btn ghost sm" type="submit">Search</button>
          </form>
        </div>

        <div className="stories-list">
          {visiblePosts.length ? visiblePosts.map((post) => (
            <article className="story-row" key={post.id}>
              <div className="story-copy">
                <div className="story-meta"><span className={`story-status ${post.published ? "is-published" : "is-draft"}`}>{post.published ? "Published" : "Draft"}</span><span>{post.category}</span><span>{formatDate(post.publishedAt)}</span><span>{post.readMinutes || 1} min read</span></div>
                <h2>{post.title}</h2>
                <p>{post.blurb || post.short || "No summary added yet."}</p>
              </div>
              <div className="story-actions">
                {post.published ? <Link className="btn ghost sm" href={`/blog/${post.slug}`} target="_blank">View ↗</Link> : null}
                <Link className="btn ghost sm" href={`/admin/edit/${post.id}`}>Edit</Link>
                <form action={deletePost}>
                  <input type="hidden" name="id" value={post.id} />
                  <button className="btn ghost sm" type="submit">Delete</button>
                </form>
              </div>
            </article>
          )) : (
            <div className="stories-empty">
              <strong>{query ? "No stories found" : status === "draft" ? "No drafts yet" : "No stories here yet"}</strong>
              <p>{query ? "Try another title, category, or phrase." : "Start with an idea and shape it into your first story."}</p>
              {!query ? <Link className="btn" href="/admin/new">Write a story</Link> : null}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
