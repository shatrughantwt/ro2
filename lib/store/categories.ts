import type { Product } from "@/lib/types";

export const STORE_CATEGORIES = [
  { name: "Gym Tees", garment: "tee", back: "#22202a", front: "#f06c9b" },
  { name: "Graphic Training Tees", garment: "graphic", back: "#e8e1d4", front: "#2f48e0" },
  { name: "Hoodies", garment: "hoodie", back: "#8a63d2", front: "#5f8f6e" },
  { name: "Sweatshirts", garment: "sweat", back: "#c9803f", front: "#9db8e0" },
  { name: "Performance Tanks", garment: "tank", back: "#20242c", front: "#e24869" },
  { name: "Training Shorts", garment: "shorts", back: "#2d4a73", front: "#6f97c4" },
  { name: "Joggers", garment: "jogger", back: "#33363f", front: "#a8a39a" },
  { name: "Gym Bags", garment: "tote", back: "#1f6f5c", front: "#d94b45" },
  { name: "Caps", garment: "cap", back: "#2b2b33", front: "#d9bd8c" },
] as const;

export const AUDIENCES = ["Men", "Women", "Unisex"] as const;

export const GARMENT_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  STORE_CATEGORIES.map((category) => [category.garment, category.name]),
);

export const EXTRAS = [
  { name: "Lifting straps", price: 149 },
  { name: "Squad shaker bottle", price: 249 },
  { name: "Training towel", price: 199 },
] as const;

export const DELIVERY_FEE = 60;

export const PRODUCT_SIZES = ["S", "M", "L", "XL"] as const;

export function isProductCategory(value: string): boolean {
  return STORE_CATEGORIES.some((category) => category.name === value);
}

export function isAudience(value: string): value is (typeof AUDIENCES)[number] {
  return (AUDIENCES as readonly string[]).includes(value);
}

export function filterProducts(
  products: Product[],
  options: { category?: string; audience?: string; priceBands?: string[]; sizes?: string[]; sort?: string },
): Product[] {
  const { category, audience, priceBands = [], sizes = [], sort = "featured" } = options;
  let shown = products.filter((product) => product.active);

  if (category && isProductCategory(category)) {
    shown = shown.filter((product) => product.category === category);
  } else if (audience && isAudience(audience)) {
    shown = shown.filter((product) => product.audience === audience);
  }

  if (priceBands.length) {
    shown = shown.filter((product) =>
      priceBands.some((band) => {
        if (band === "under") return product.price < 199;
        if (band === "mid") return product.price >= 199 && product.price <= 499;
        if (band === "upper") return product.price >= 500 && product.price <= 999;
        if (band === "high") return product.price > 999;
        return false;
      }),
    );
  }

  if (sizes.length) {
    shown = shown.filter((product) => sizes.some((size) => product.sizes.includes(size)));
  }

  if (sort === "low") shown = [...shown].sort((a, b) => a.price - b.price);
  if (sort === "high") shown = [...shown].sort((a, b) => b.price - a.price);

  return shown;
}
