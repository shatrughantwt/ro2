import type { Metadata } from "next";
import Link from "next/link";
import { CategoryStrip } from "@/components/store/CategoryStrip";
import { HeroSlider } from "@/components/store/HeroSlider";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import { getProducts } from "@/lib/data/products";
import { isAudience, isProductCategory } from "@/lib/store/categories";

export const metadata: Metadata = {
  title: "Shape Squad Store — Gym clothing and training essentials",
  description:
    "Performance tees, training layers and gym essentials built for every workout. Cash on delivery across India.",
};

export const revalidate = 60;

const AUDIENCES = [
  { label: "Men", className: "person-one" },
  { label: "Women", className: "person-two" },
  { label: "Unisex", className: "person-three" },
];

export default async function StorePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; audience?: string }>;
}) {
  const params = await searchParams;
  const category = params.category && isProductCategory(params.category) ? params.category : undefined;
  const audience = params.audience && isAudience(params.audience) ? params.audience : undefined;
  const products = await getProducts();

  return (
    <main>
      <HeroSlider />
      <CategoryStrip />
      <section className="audience" aria-labelledby="audience-title">
        <h2 id="audience-title">Category</h2>
        <div className="audience-grid">
          {AUDIENCES.map((item) => (
            <Link
              className="audience-card"
              key={item.label}
              href={`/store?audience=${item.label}#shop`}
            >
              <div className="audience-art">
                <span className={`audience-person ${item.className}`} aria-hidden="true" />
                {item.label === "Unisex" ? (
                  <span className="audience-person person-four" aria-hidden="true" />
                ) : null}
                <p className="audience-label">{item.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <StoreCatalog products={products} category={category} audience={audience} />
      <section className="store-about" id="about" aria-labelledby="store-about-title">
        <div className="store-about-copy">
          <p className="store-about-eyebrow">ABOUT THE STORE</p>
          <h2 id="store-about-title">Gear for the work you put in.</h2>
          <p>
            Shape Squad Store brings together comfortable training wear and gym essentials for
            every session. Find your fit, choose your style, and get ready to show up stronger.
          </p>
          <Link href="/store#shop">Explore the collection</Link>
        </div>
      </section>
    </main>
  );
}
