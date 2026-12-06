"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/store/CartProvider";
import { GarmentTile } from "@/components/store/Garment";
import { INDIA_STATES } from "@/lib/store/india-states";
import { formatINR } from "@/lib/utils";

type Result = {
  reference: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export function CheckoutForm() {
  const {
    lines,
    ready,
    count,
    subtotal,
    savings,
    deliveryFee,
    setQuantity,
    setSize,
    remove,
    clear,
    openCart,
  } = useCart();

  const [payment, setPayment] = useState<"cod" | "pickup">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [savedAmount, setSavedAmount] = useState(0);

  const fee = payment === "pickup" ? 0 : deliveryFee;
  const total = subtotal + fee;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const missingSize = lines.find(
      (line) => line.kind === "product" && line.sizes?.length && !line.size,
    );
    if (missingSize) {
      setError(`Please choose a size for ${missingSize.name}.`);
      return;
    }

    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      addressLine: String(form.get("addressLine") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      pincode: String(form.get("pincode") ?? ""),
      notes: String(form.get("notes") ?? ""),
      paymentMethod: payment,
      website: String(form.get("website") ?? ""),
      items: lines.map((line) =>
        line.kind === "product"
          ? {
              productSlug: line.productSlug,
              size: line.size,
              quantity: line.quantity,
            }
          : { name: line.name, quantity: line.quantity },
      ),
    };

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as Partial<Result> & { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not place your order.");
      setSavedAmount(savings);
      setResult(data as Result);
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not place your order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <section className="checkout-page">
        <div className="checkout-top">
          <h1>Order placed</h1>
          <span className="checkout-secure">
            <span>✓</span> Request received
          </span>
        </div>
        <div className="checkout-summary" style={{ maxWidth: 620, margin: "0 auto", padding: 28 }}>
          <h2 style={{ marginTop: 0 }}>Thank you!</h2>
          <p>
            Your order request <strong>{result.reference}</strong> is in. We will call you on the
            number you shared to confirm the order and delivery.
          </p>
          <div className="checkout-totals">
            <div>
              <span>Subtotal</span>
              <span>{formatINR(result.subtotal)}</span>
            </div>
            <div>
              <span>Delivery</span>
              <span>{result.deliveryFee ? formatINR(result.deliveryFee) : "Free"}</span>
            </div>
            <div className="grand">
              <span>Total</span>
              <span>{formatINR(result.total)}</span>
            </div>
          </div>
          <p className="checkout-saved">You save {formatINR(savedAmount)} on this order</p>
          <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
            <Link className="btn" href="/store" style={{ display: "inline-block" }}>
              Continue shopping
            </Link>
            <Link className="btn ghost" href="/" style={{ display: "inline-block" }}>
              Back to Shape Squad
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!ready) {
    return (
      <section className="checkout-page">
        <p>Loading your cart...</p>
      </section>
    );
  }

  if (!lines.length) {
    return (
      <section className="checkout-page">
        <div className="checkout-top">
          <h1>Checkout</h1>
        </div>
        <div className="checkout-summary" style={{ maxWidth: 520, padding: 28 }}>
          <h2 style={{ marginTop: 0 }}>Your cart is empty</h2>
          <p>Add a tee, hoodie or training essential and come back here to order.</p>
          <Link className="btn" href="/store#shop" style={{ display: "inline-block", marginTop: 12 }}>
            Browse products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-top">
        <h1>Checkout</h1>
        <span className="checkout-secure">
          <span>✓</span> Cash on delivery
        </span>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <div className="checkout-grid">
          <section>
            <div className="checkout-login">
              <div>
                <strong>Order request, not a payment</strong>
                <small>Place your order and we will call to confirm it.</small>
              </div>
              <button type="button" className="checkout-login-button" onClick={openCart}>
                View cart
              </button>
            </div>

            <p className="checkout-label">DELIVER TO</p>
            <div className="checkout-address">
              <h3>ADDRESS</h3>
              <div className="checkout-fields">
                <input
                  className="wide"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  name="pincode"
                  placeholder="PIN code"
                  aria-label="PIN code"
                />
                <input required name="city" placeholder="City" aria-label="City" />
                <select required name="state" aria-label="State" defaultValue="">
                  <option value="">Select state</option>
                  {INDIA_STATES.map((state) => (
                    <option value={state} key={state}>
                      {state}
                    </option>
                  ))}
                </select>
                <input
                  className="wide"
                  required={payment === "cod"}
                  name="addressLine"
                  placeholder={
                    payment === "pickup"
                      ? "Address is not needed for store pickup"
                      : "Flat, house no., building"
                  }
                  aria-label="Flat, house no., building"
                  disabled={payment === "pickup"}
                />
                <textarea
                  className="wide"
                  name="notes"
                  rows={3}
                  placeholder="Area, landmark, or delivery notes (optional)"
                  aria-label="Delivery notes"
                  style={{ padding: "10px 14px", resize: "vertical" }}
                />
                <div className="wide">
                  <h3 className="contact-title">CONTACT</h3>
                </div>
                <input required className="wide" name="customerName" placeholder="Full name" aria-label="Full name" autoComplete="name" />
                <input
                  required
                  className="wide"
                  type="tel"
                  name="phone"
                  placeholder="+91 Mobile number"
                  aria-label="Mobile number"
                  autoComplete="tel"
                />
                <input
                  className="wide"
                  type="email"
                  name="email"
                  placeholder="name@email.com, for your receipt"
                  aria-label="Email"
                  autoComplete="email"
                />
                <div className="wide" style={{ display: "grid", gap: 8 }}>
                  <h3 style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 11 }}>
                    PAYMENT
                  </h3>
                  <label className="filter-option" style={{ margin: 0, color: "var(--fg)" }}>
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === "cod"}
                      onChange={() => setPayment("cod")}
                    />{" "}
                    Cash on delivery (₹60 delivery)
                  </label>
                  <label className="filter-option" style={{ margin: 0, color: "var(--fg)" }}>
                    <input
                      type="radio"
                      name="payment"
                      checked={payment === "pickup"}
                      onChange={() => setPayment("pickup")}
                    />{" "}
                    Pay at store / pickup (no delivery fee)
                  </label>
                </div>
                <div aria-hidden="true" style={{ display: "none" }}>
                  <label htmlFor="checkout-website">Website</label>
                  <input id="checkout-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
              </div>
            </div>
          </section>

          <aside className="checkout-summary-column">
            <div className="checkout-summary-head">
              ORDER SUMMARY ({count} items)
              <button type="button" className="checkout-edit" onClick={openCart}>
                Edit items
              </button>
            </div>
            <div className="checkout-summary">
              {lines.map((line) => (
                <div className="checkout-item" key={line.key}>
                  <div className="checkout-item-art">
                    {line.garment ? (
                      <GarmentTile garment={line.garment} back={line.color ?? "#333"} front={line.color ?? "#333"} />
                    ) : (
                      <span>＋</span>
                    )}
                  </div>
                  <div>
                    <p className="checkout-item-name">{line.name}</p>
                    <p className="checkout-item-meta">× {line.quantity}</p>
                    {line.kind === "product" && line.sizes?.length ? (
                      <select
                        value={line.size ?? ""}
                        onChange={(event) => setSize(line.key, event.target.value)}
                        aria-label={`Size for ${line.name}`}
                        style={{ marginTop: 5, padding: "4px 8px", borderRadius: 7, border: "1px solid var(--line)", background: "var(--surface)", color: "var(--fg)", fontSize: 12 }}
                      >
                        <option value="">Choose size</option>
                        {line.sizes.map((size) => (
                          <option value={size} key={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
                      <button
                        type="button"
                        className="checkout-edit"
                        aria-label={`Decrease quantity of ${line.name}`}
                        onClick={() => setQuantity(line.key, line.quantity - 1)}
                      >
                        −
                      </button>
                      <button
                        type="button"
                        className="checkout-edit"
                        aria-label={`Increase quantity of ${line.name}`}
                        onClick={() => setQuantity(line.key, line.quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="checkout-edit"
                        aria-label={`Remove ${line.name}`}
                        onClick={() => remove(line.key)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="checkout-item-price">{formatINR(line.price * line.quantity)}</span>
                </div>
              ))}

              <div className="checkout-totals">
                <div>
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div>
                  <span>Delivery</span>
                  <span>{fee ? formatINR(fee) : "Free"}</span>
                </div>
                <div className="grand">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>
              <p className="checkout-saved">You save {formatINR(savings)} on this order</p>
            </div>

            {error ? (
              <p role="alert" style={{ color: "#cc3a1d", margin: "12px 0 0", fontSize: 13 }}>
                {error}
              </p>
            ) : null}

            <button type="submit" className="checkout-place" disabled={submitting}>
              {submitting ? "Placing order..." : "Place order"}
            </button>
            <p className="checkout-note">We confirm every order by phone before dispatch.</p>
          </aside>
        </div>
      </form>
    </section>
  );
}
