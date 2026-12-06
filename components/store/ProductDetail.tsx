"use client";

import Link from "next/link";
import { useState } from "react";
import { EXTRAS } from "@/lib/store/extras";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "./CartProvider";
import { Garment } from "./Garment";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const { addProduct, addExtra } = useCart();
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [extras, setExtras] = useState<string[]>([]);
  const [liked, setLiked] = useState(false);
  const [error, setError] = useState("");
  const discount = Math.max(1, Math.round(100 - (product.price / product.compareAt) * 100));

  function toggleExtra(name: string) {
    setExtras((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }

  function addToCart() {
    if (product.sizes.length && !size) {
      setError("Please choose a size first.");
      return;
    }
    setError("");
    addProduct(product, size, quantity);
    for (const extra of EXTRAS) {
      if (extras.includes(extra.name)) addExtra(extra.name, extra.price);
    }
  }

  return (
    <section className="detail-page active" id="detail-page" aria-live="polite">
      <p className="detail-crumbs">
        <Link href="/store" id="detail-home">
          Home
        </Link>{" "}
        ›{" "}
        <Link href={`/store?category=${encodeURIComponent(product.category)}#shop`} id="detail-category">
          {product.category}
        </Link>{" "}
        › <strong>{product.audience}</strong>
      </p>
      <div className="detail-layout">
        <div className="detail-visual" aria-label={`${product.name} illustration`}>
          <svg viewBox="0 0 120 120" role="img" aria-label={product.name}>
            <Garment type={product.garment} fill={product.color} />
          </svg>
        </div>
        <div className="detail-info">
          <div className="detail-heading">
            <h1 className="detail-name">{product.name}</h1>
            <button
              className="detail-heart"
              type="button"
              aria-label={`${liked ? "Remove" : "Add"} ${product.name} ${liked ? "from" : "to"} wishlist`}
              aria-pressed={liked}
              onClick={() => setLiked((value) => !value)}
            >
              {liked ? "♥" : "♡"}
            </button>
          </div>
          <p className="detail-price">
            {formatINR(product.price)} <del>{formatINR(product.compareAt)}</del>{" "}
            <em>{discount}% OFF</em>
          </p>
          <p className="detail-tax">Inclusive of all taxes</p>

          {product.sizes.length ? (
            <>
              <label className="detail-size-label" htmlFor="detail-size">
                Select size
              </label>
              <select
                className="detail-size"
                id="detail-size"
                value={size}
                onChange={(event) => {
                  setSize(event.target.value);
                  setError("");
                }}
                required
              >
                <option value="">Choose size</option>
                {product.sizes.map((option) => (
                  <option value={option} key={option}>
                    {option}
                  </option>
                ))}
              </select>
            </>
          ) : null}

          <div className="detail-extras">
            <h3>COMPLETE YOUR GYM KIT</h3>
            {EXTRAS.map((extra) => (
              <label className="detail-extra" key={extra.name}>
                <input
                  type="checkbox"
                  checked={extras.includes(extra.name)}
                  onChange={() => toggleExtra(extra.name)}
                />{" "}
                {extra.name} <strong>+{formatINR(extra.price)}</strong>
              </label>
            ))}
          </div>

          <div className="detail-buy-row">
            <div className="quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <output id="quantity-value">{quantity}</output>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => Math.min(10, value + 1))}
              >
                +
              </button>
            </div>
            <button type="button" className="detail-buy" id="detail-buy" onClick={addToCart}>
              Go to cart
            </button>
          </div>
          <p className="err" role="alert" style={{ minHeight: "1.2em", color: "var(--accent)" }}>
            {error}
          </p>

          <ul className="detail-benefits">
            <li>Comfortable fit for training and everyday wear</li>
            <li>Soft, breathable fabric</li>
            <li>Built for movement and repeated workouts</li>
            <li>Easy-care fabric for regular use</li>
            <li>Hassle-free replacements</li>
            <li>Delivery in 5–7 working days</li>
          </ul>
        </div>
      </div>

      {related.length ? (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title">Related products</h2>
          <div className="related-track">
            {related.map((item) => (
              <Link className="related-card" href={`/store/${item.slug}`} key={item.id}>
                <div className="related-art">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <Garment type={item.garment} fill={item.color} />
                  </svg>
                </div>
                <p>{item.name}</p>
                <strong>{formatINR(item.price)}</strong>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
