import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/store/ProductDetail";
import { getProduct, getProducts } from "@/lib/data/products";

export const revalidate = 60;

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: `${product.name} — ${product.category} from the Shape Squad store. ${product.audience} fit.`,
    openGraph: { title: product.name, description: `${product.category} · ₹${product.price}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [product, products] = await Promise.all([getProduct(slug), getProducts()]);
  if (!product) notFound();

  const related = products.filter((item) => item.slug !== product.slug).slice(0, 8);

  return (
    <main>
      <ProductDetail product={product} related={related} />
    </main>
  );
}
