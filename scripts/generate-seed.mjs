// Generates lib/seed-data.ts and supabase/seed.sql from the content that
// shipped with the original static site (stored in scripts/data/).
import fs from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

const postsRaw = JSON.parse(fs.readFileSync(resolve(import.meta.dirname, "data/posts.json"), "utf8"));
const storeRaw = JSON.parse(fs.readFileSync(resolve(import.meta.dirname, "data/products.json"), "utf8"));

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MONTHS = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
const isoDate = (display) => {
  const [day, month, year] = display.split(" ");
  return `${year}-${MONTHS[month]}-${day.padStart(2, "0")}`;
};

const categoryForGarment = {
  tee: "Gym Tees",
  graphic: "Graphic Training Tees",
  hoodie: "Hoodies",
  sweat: "Sweatshirts",
  tank: "Performance Tanks",
  shorts: "Training Shorts",
  jogger: "Joggers",
  tote: "Gym Bags",
  cap: "Caps",
};

const audiences = [
  "Unisex", "Men", "Unisex", "Unisex", "Women", "Men", "Unisex",
  "Unisex", "Men", "Men", "Unisex", "Women", "Women",
];

const posts = postsRaw.map((post, index) => ({
  id: `seed-post-${index}`,
  slug: slugify(post.title),
  title: post.title,
  category: post.cat,
  blurb: post.blurb,
  short: post.short,
  intro: post.intro,
  sections: post.secs.map(([heading, text, bullets]) => ({
    heading,
    text,
    ...(bullets?.length ? { bullets } : {}),
  })),
  faqs: post.faqs.map(([question, answer]) => ({ question, answer })),
  icon: post.icon,
  tone: post.k,
  published: true,
  publishedAt: `${isoDate(post.date)}T12:00:00+05:30`,
  readMinutes: Math.max(1, Math.round(post.min)),
}));

const products = storeRaw.products.map(([name, garment, color, price, sizes], index) => ({
  id: `seed-product-${index}`,
  slug: slugify(name),
  name,
  category: categoryForGarment[garment],
  audience: audiences[index],
  garment,
  color,
  price,
  compareAt: Math.round(price * 1.5),
  sizes,
  active: true,
  sortOrder: index,
}));

const ts = `// Generated from the original Shape Squad content. Mirrors supabase/seed.sql.
// This file is only a fallback so the site can render before Supabase is connected.
import type { Post, Product } from "./types";

export const seedPosts: Post[] = ${JSON.stringify(posts, null, 2)};

export const seedProducts: Product[] = ${JSON.stringify(products, null, 2)};
`;
fs.writeFileSync(resolve(ROOT, "lib/seed-data.ts"), ts);

const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `$json$${JSON.stringify(value)}$json$::jsonb`;
const textArray = (values) => `array[${values.map(quote).join(", ")}]::text[]`;

const postRows = posts
  .map(
    (post) =>
      `  (${quote(post.slug)}, ${quote(post.title)}, ${quote(post.category)}, ${quote(post.blurb)}, ${quote(post.short)}, ${json(post.intro)}, ${json(post.sections)}, ${json(post.faqs)}, ${quote(post.icon)}, ${post.tone}, true, ${quote(post.publishedAt)}, ${post.readMinutes})`,
  )
  .join(",\n");

const productRows = products
  .map(
    (product) =>
      `  (${quote(product.slug)}, ${quote(product.name)}, ${quote(product.category)}, ${quote(product.audience)}, ${quote(product.garment)}, ${quote(product.color)}, ${product.price}, ${product.compareAt}, ${textArray(product.sizes)}, true, ${product.sortOrder})`,
  )
  .join(",\n");

const sql = `-- Seed content migrated from the original Shape Squad static site.
-- Idempotent: safe to run more than once.
insert into public.posts
  (slug, title, category, blurb, short, intro, sections, faqs, icon, tone, published, published_at, read_minutes)
values
${postRows}
on conflict (slug) do nothing;

insert into public.products
  (slug, name, category, audience, garment, color, price, compare_at, sizes, active, sort_order)
values
${productRows}
on conflict (slug) do nothing;
`;
fs.writeFileSync(resolve(ROOT, "supabase/seed.sql"), sql);

console.log(`wrote ${posts.length} posts and ${products.length} products`);
