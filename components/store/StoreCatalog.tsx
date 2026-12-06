"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { filterProducts } from "@/lib/store/categories";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "./CartProvider";
import { GarmentTile } from "./Garment";

const PRICE_BANDS = [
  { value: "under", label: "Under ₹199" },
  { value: "mid", label: "₹199 to ₹499" },
  { value: "upper", label: "₹500 to ₹999" },
  { value: "high", label: "₹999+" },
];

const SIZES = ["S", "M", "L", "XL"];

function ProductCard({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const [liked, setLiked] = useState(false);
  const discount = Math.max(1, Math.round(100 - (product.price / product.compareAt) * 100));

  return (
    <article className="product-card">
      <div className="product-art">
        <Link href={`/store/${product.slug}`} aria-label={`View ${product.name}`}>
          <GarmentTile garment={product.garment} back={product.color} front={product.color} />
        </Link>
        <button
          type="button"
          className="heart"
          aria-label={`${liked ? "Remove" : "Add"} ${product.name} ${liked ? "from" : "to"} wishlist`}
          aria-pressed={liked}
          onClick={() => setLiked((value) => !value)}
        >
          {liked ? "♥" : "♡"}
        </button>
      </div>
      <div className="product-info">
        <Link className="product-name" href={`/store/${product.slug}`}>
          {product.name}
        </Link>
        <p className="product-price">
          {formatINR(product.price)} <del>{formatINR(product.compareAt)}</del>{" "}
          <em>({discount}% OFF)</em>
        </p>
        <button
          className="add-cart"
          type="button"
          onClick={() => addProduct(product)}
          title={product.sizes.length ? "Choose your size at checkout" : undefined}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}

export function StoreCatalog({
  products,
  category,
  audience,
}: {
  products: Product[];
  category?: string;
  audience?: string;
}) {
  const [priceBands, setPriceBands] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [sort, setSort] = useState("featured");

  const shown = useMemo(
    () => filterProducts(products, { category, audience, priceBands, sizes, sort }),
    [products, category, audience, priceBands, sizes, sort],
  );

  const current = category || audience || "All styles";

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  return (
    <section className="listing active" id="shop" aria-live="polite">
      <p className="crumbs">
        <Link href="/store" id="listing-home">
          Home
        </Link>
        &nbsp; / &nbsp;<span>Clothing</span>&nbsp; / &nbsp;<strong>{current}</strong>
      </p>
      <div className="listing-layout">
        <aside className="filters">
          <p className="filter-title">FILTERS</p>
          <div className="filter-group">
            <h3>PRICE</h3>
            {PRICE_BANDS.map((band) => (
              <label className="filter-option" key={band.value}>
                <input
                  type="checkbox"
                  checked={priceBands.includes(band.value)}
                  onChange={() => setPriceBands((list) => toggle(list, band.value))}
                />{" "}
                {band.label}
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h3>SIZE</h3>
            {SIZES.map((size) => (
              <label className="filter-option" key={size}>
                <input
                  type="checkbox"
                  checked={sizes.includes(size)}
                  onChange={() => setSizes((list) => toggle(list, size))}
                />{" "}
                {size}
              </label>
            ))}
          </div>
        </aside>
        <div>
          <div className="listing-top">
            <span>
              Showing 1–{shown.length} of {shown.length} products
            </span>
            <label>
              ↕{" "}
              <select
                id="sort-products"
                aria-label="Sort products"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Sort</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
          <div className="product-grid" id="product-grid">
            {shown.length ? (
              shown.map((product) => <ProductCard product={product} key={product.id} />)
            ) : (
              <p>No products match those filters. Try clearing a filter.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
