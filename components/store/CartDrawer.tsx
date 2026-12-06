"use client";

import Link from "next/link";
import { EXTRA_ICON, EXTRAS } from "@/lib/store/extras";
import { formatINR } from "@/lib/utils";
import { useCart } from "./CartProvider";
import { GarmentTile } from "./Garment";

function LineArt({ garment, color }: { garment?: string; color?: string }) {
  if (!garment) return <span aria-hidden="true">＋</span>;
  return <GarmentTile garment={garment} back={color ?? "#333"} front={color ?? "#333"} />;
}

export function CartDrawer() {
  const {
    lines,
    count,
    subtotal,
    savings,
    drawerOpen,
    closeCart,
    setQuantity,
    remove,
    addExtra,
  } = useCart();

  return (
    <div
      className={`cart-overlay${drawerOpen ? " open" : ""}`}
      id="cart-overlay"
      aria-hidden={!drawerOpen}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart();
      }}
    >
      <aside
        className="cart-drawer cart-summary"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
      >
        <div className="drawer-head">
          <span id="drawer-title">YOUR CART ({count})</span>
          <button className="drawer-close" type="button" aria-label="Close cart" onClick={closeCart}>
            ×
          </button>
        </div>

        {lines.length ? (
          <div className="drawer-cart-list">
            {lines.map((line) => (
              <div className="drawer-cart-row" key={line.key}>
                <div className="cart-line-art">
                  <LineArt garment={line.garment} color={line.color} />
                </div>
                <div className="cart-line-main">
                  <p className="cart-line-name">
                    {line.name}
                    {line.size ? ` · ${line.size}` : ""}
                  </p>
                  <div className="cart-line-price">
                    {formatINR(line.price)}{" "}
                    <del>{formatINR(line.compareAt)}</del>
                    <em>{Math.max(1, Math.round(100 - (line.price / line.compareAt) * 100))}% off</em>
                  </div>
                </div>
                <div className="cart-line-actions">
                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${line.name}`}
                      onClick={() => setQuantity(line.key, line.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${line.name}`}
                      onClick={() => setQuantity(line.key, line.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cart-remove"
                    aria-label={`Remove ${line.name}`}
                    onClick={() => remove(line.key)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="drawer-success" style={{ color: "var(--muted)" }}>
            Your cart is empty. Add something from the store.
          </p>
        )}

        <section className="cart-suggestions">
          <h3>COMPLETE YOUR GYM KIT</h3>
          {EXTRAS.map((extra) => (
            <div className="cart-suggestion" key={extra.name}>
              <span>
                {EXTRA_ICON[extra.name]} {extra.name} · {formatINR(extra.price)}
              </span>
              <button type="button" onClick={() => addExtra(extra.name, extra.price)}>
                + ADD
              </button>
            </div>
          ))}
        </section>

        {lines.length ? (
          <div className="drawer-cart-footer">
            <div className="cart-subtotal">
              <span>
                Subtotal · <strong style={{ color: "#198344" }}>You save {formatINR(savings)}</strong>
              </span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            <div className="cart-footer-actions">
              <Link href="/store/checkout" onClick={closeCart} className="view-cart-button">
                Checkout
              </Link>
            </div>
          </div>
        ) : (
          <div className="drawer-cart-footer">
            <Link href="/store#shop" onClick={closeCart} className="checkout-button" style={{ display: "block", textAlign: "center", padding: 12, borderRadius: 24, background: "#ffbd19", color: "#151515", fontWeight: 600 }}>
              Browse products
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
