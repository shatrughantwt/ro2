import { seedProducts } from "@/lib/seed-data";
import { getPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { mapProduct } from "./mappers";

const PRODUCT_COLUMNS =
  "id, slug, name, category, audience, garment, color, price, compare_at, sizes, active, sort_order";

export async function getProducts(): Promise<Product[]> {
  const supabase = getPublicClient();
  if (!supabase) return seedProducts;

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Could not load products from Supabase; using bundled seed content.", error.message);
    return seedProducts;
  }

  return (data ?? []).map(mapProduct);
}

export async function getProductsForAdmin(): Promise<Product[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProduct);
}

export async function getProductForAdmin(id: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProduct(data) : null;
}

export async function getProduct(slug: string): Promise<Product | null> {
  const supabase = getPublicClient();
  if (!supabase) return seedProducts.find((product) => product.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    console.error(`Could not load product "${slug}"; using bundled seed content.`, error.message);
    return seedProducts.find((product) => product.slug === slug) ?? null;
  }

  return data ? mapProduct(data) : null;
}

/** Server-side price lookup used when validating an order. Never trust client prices. */
export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const unique = [...new Set(slugs)];
  if (!unique.length) return [];

  const supabase = getPublicClient();
  if (!supabase) return seedProducts.filter((product) => unique.includes(product.slug));

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .in("slug", unique)
    .eq("active", true);

  if (error) {
    console.error("Could not validate products against Supabase; using bundled seed content.", error.message);
    return seedProducts.filter((product) => unique.includes(product.slug));
  }

  return (data ?? []).map(mapProduct);
}
