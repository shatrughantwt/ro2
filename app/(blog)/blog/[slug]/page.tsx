import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArt } from "@/components/blog/BlogArt";
import { getPost, getPosts } from "@/lib/data/posts";
import type { PostContentBlock, PostInline } from "@/lib/types";
import { SITE } from "@/lib/site";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

type Params = { slug: string };

function InlineText({ items }: { items: PostInline[] }) {
  return <>{items.map((item, index) => {
    let content: React.ReactNode = item.text;
    if (item.bold) content = <strong>{content}</strong>;
    if (item.italic) content = <em>{content}</em>;
    if (item.underline) content = <u>{content}</u>;
    return <span key={`${index}-${item.text.slice(0, 12)}`}>{content}</span>;
  })}</>;
}

function RichStory({ blocks }: { blocks: PostContentBlock[] }) {
  let headingIndex = 0;
  return <>{blocks.map((block, index) => {
    if (block.type === "image" && block.src) return <figure className="story-image" key={`image-${index}`}><img src={block.src} alt={block.alt ?? ""} loading="lazy" /></figure>;
    if (block.type === "heading") {
      const id = `s${headingIndex++}`;
      return block.level === 3
        ? <h3 id={id} key={`heading-${index}`}><InlineText items={block.text ?? []} /></h3>
        : <h2 id={id} tabIndex={-1} key={`heading-${index}`}><InlineText items={block.text ?? []} /></h2>;
    }
    if (block.type === "quote") return <blockquote key={`quote-${index}`}><InlineText items={block.text ?? []} /></blockquote>;
    if (block.type === "bulletList" || block.type === "orderedList") {
      const List = block.type === "bulletList" ? "ul" : "ol";
      return <List key={`list-${index}`}>{(block.items ?? []).map((item, itemIndex) => <li key={itemIndex}><InlineText items={item} /></li>)}</List>;
    }
    return <p key={`paragraph-${index}`}><InlineText items={block.text ?? []} /></p>;
  })}</>;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };

  return {
    title: post.title,
    description: post.blurb || post.short,
    openGraph: {
      title: post.title,
      description: post.blurb || post.short,
      type: "article",
      publishedTime: post.publishedAt,
      ...(post.coverImageUrl ? { images: [post.coverImageUrl] } : {}),
    },
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const richContent = post.contentJson ?? [];
  const sectionTitles = richContent.length
    ? richContent.filter((block) => block.type === "heading").map((block) => block.text?.map((part) => part.text).join("") ?? "")
    : post.sections.map((section) => section.heading);
  const faqIndex = post.sections.length;
  const joinIndex = faqIndex + (post.faqs.length ? 1 : 0);
  const toc = [...sectionTitles, ...(post.faqs.length ? ["Frequently asked questions"] : []), "Join the Squad"];
  const published = formatDate(post.publishedAt);
  const url = `${SITE.url}/blog/${post.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.blurb || post.short,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: { "@type": "Organization", name: "Shape Squad" },
    publisher: { "@type": "Organization", name: "Shape Squad" },
    mainEntityOfPage: url,
    articleSection: post.category,
    ...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
  };

  const faqSchema = post.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const related = posts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <main className="wrap" style={{ paddingBlock: "36px 56px" }}>
      <article>
        <div className="crumb">
          <Link href="/blog">Blog</Link>
          <span aria-hidden="true">›</span>
          <strong>{post.category}</strong>
        </div>
        <h1>{post.title}</h1>
        <div className="byline">
          <div className="avatar" aria-hidden="true">
            SS
          </div>
          <div>
            <b>Shape Squad Team</b>
            <span>Published {published}</span>
            <span aria-hidden="true">|</span>
            <span>
              <b>Updated {published}</b>
            </span>
            <span aria-hidden="true">|</span>
            <span>{post.readMinutes || 1} min read</span>
          </div>
        </div>
        {post.coverImageUrl ? <img className="art article-cover" src={post.coverImageUrl} alt={post.title} /> : <BlogArt icon={post.icon} tone={post.tone} label={post.title} />}
        <div className="cols">
          <div className="prose">
            {post.short ? (
              <p className="short">
                <strong>The short answer:</strong> {post.short}
              </p>
            ) : null}
            {richContent.length ? <RichStory blocks={richContent} /> : <>
              {post.intro.map((paragraph, index) => <p key={`intro-${index}`}>{paragraph}</p>)}
              {post.sections.map((section, index) => (
                <div key={section.heading}>
                  <h2 id={`s${index}`} tabIndex={-1}>{section.heading}</h2>
                  {section.text ? <p>{section.text}</p> : null}
                  {section.bullets?.length ? <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : null}
                </div>
              ))}
            </>}
            {post.faqs.length ? (
              <div>
                <h2 id={`s${faqIndex}`} tabIndex={-1}>
                  Frequently asked questions
                </h2>
                {post.faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="cta" id={`s${joinIndex}`} tabIndex={-1}>
              <h2>Join the Squad</h2>
              <p>Train with people who keep you going.</p>
              <Link className="btn" href="/?join=1">
                Join
              </Link>
            </div>
          </div>
          <aside className="toc" aria-label="On this page">
            <h2>On this Page</h2>
            {toc.map((title, index) => (
              <a key={title} href={`#s${index}`}>
                {title}
              </a>
            ))}
          </aside>
        </div>
      </article>

      {related.length ? (
        <section style={{ marginTop: 56 }}>
          <div className="head">
            <h2>More from the blog</h2>
            <Link className="link" href="/blog">
              View all ↗
            </Link>
          </div>
          <div className="grid">
            {related.map((item) => (
              <Link className="card" href={`/blog/${item.slug}`} key={item.id}>
              {item.coverImageUrl ? <img className="art" src={item.coverImageUrl} alt={item.title} /> : <BlogArt icon={item.icon} tone={item.tone} />}
                <span className="body">
                  <span className="pill">{item.category}</span>
                  <span className="meta">
                    {formatDate(item.publishedAt)} • {item.readMinutes || 1} min read
                  </span>
                  <h3>{item.title}</h3>
                  <span className="more">Read More ↗</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}
    </main>
  );
}
