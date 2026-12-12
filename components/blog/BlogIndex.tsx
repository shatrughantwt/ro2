"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BlogArt } from "@/components/blog/BlogArt";
import { CardSelect } from "@/components/ui/CardSelect";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const PER_PAGE = 6;

export function BlogIndex({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(posts.map((post) => post.category))],
    [posts],
  );

  const found = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (category && post.category !== category) return false;
      if (!needle) return true;
      return `${post.title} ${post.blurb} ${post.category}`.toLowerCase().includes(needle);
    });
  }, [posts, query, category]);

  const totalPages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = found.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const latest = posts[0];

  return (
    <main className="wrap" id="app">
      <section className="hero">
        <div className="stack">
          <h1>
            Get in shape with your <em>squad</em>
          </h1>
          <p>
            Workout guides, food tips and gear for people who want to train regularly and enjoy it.
          </p>
          <div className="row">
            <a className="btn" href="#articles">
              Read the blog
            </a>
            <Link className="btn ghost" href="/store">
              Explore Our Store
            </Link>
          </div>
        </div>
        {latest ? (
          latest.coverImageUrl ? <img className="art" src={latest.coverImageUrl} alt={latest.title} /> : <BlogArt icon={latest.icon} tone={latest.tone} label="Dumbbell illustration" />
        ) : null}
      </section>

      <div id="articles" className="head">
        <h2>Latest articles</h2>
        <span className="meta">
          {found.length} article{found.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="stack">
        <form
          className="search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
          }}
        >
          <input
            className="field"
            id="q"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search articles..."
            aria-label="Search articles"
          />
          <button className="btn" type="submit">
            Search
          </button>
        </form>

        <CardSelect
          className="blog-category-select"
          label="Filter by category"
          ariaLabel="Choose blog category"
          value={category}
          onValueChange={(value) => { setCategory(value); setPage(1); }}
          options={[
            { value: "", label: "All categories", description: "Browse every article", trailing: posts.length },
            ...categories.map((item) => {
              const count = posts.filter((post) => post.category === item).length;
              return { value: item, label: item, description: `${count} ${count === 1 ? "article" : "articles"}`, trailing: count };
            }),
          ]}
        />

        <div className="grid" id="list" aria-live="polite">
          {visible.length ? (
            visible.map((post) => (
              <Link className="card" href={`/blog/${post.slug}`} key={post.id}>
                {post.coverImageUrl ? <img className="art" src={post.coverImageUrl} alt={post.title} /> : <BlogArt icon={post.icon} tone={post.tone} />}
                <span className="body">
                  <span className="pill">{post.category}</span>
                  <span className="meta">
                    {formatDate(post.publishedAt)} • {post.readMinutes || 1} min read
                  </span>
                  <h3>{post.title}</h3>
                  <span className="more">Read More ↗</span>
                </span>
              </Link>
            ))
          ) : (
            <p>No articles found. Try another word or choose All categories.</p>
          )}
        </div>

        {totalPages > 1 ? (
          <div className="pages" id="pages">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
              <button
                type="button"
                key={number}
                aria-current={number === currentPage ? "page" : undefined}
                onClick={() => setPage(number)}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
