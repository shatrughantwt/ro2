import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getProductsBySlugs } from "@/lib/data/products";
import { DELIVERY_FEE, EXTRAS } from "@/lib/store/categories";
import { isIndiaState } from "@/lib/store/india-states";
import { getPublicClient } from "@/lib/supabase/public";
import type { OrderItem } from "@/lib/types";
import { isValidEmail, isValidPhone, isValidPincode } from "@/lib/utils";

type IncomingItem = {
  productSlug?: unknown;
  name?: unknown;
  size?: unknown;
  quantity?: unknown;
};

type OrderPayload = {
  customerName?: unknown;
  phone?: unknown;
  email?: unknown;
  addressLine?: unknown;
  city?: unknown;
  state?: unknown;
  pincode?: unknown;
  notes?: unknown;
  paymentMethod?: unknown;
  items?: unknown;
  website?: unknown;
};

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const int = (value: unknown) => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
};

function reference() {
  return `SS-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  let body: OrderPayload;
  try {
    body = (await request.json()) as OrderPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (text(body.website, 50)) return NextResponse.json({ ok: true });

  const customerName = text(body.customerName, 120);
  const phone = text(body.phone, 30);
  const email = text(body.email, 180);
  const city = text(body.city, 80);
  const state = text(body.state, 80);
  const pincode = text(body.pincode, 10);
  const notes = text(body.notes, 1000);
  const paymentMethod = body.paymentMethod === "pickup" ? "pickup" : "cod";
  const addressLine = paymentMethod === "pickup" ? "Store pickup" : text(body.addressLine, 240);

  if (!customerName) return NextResponse.json({ error: "Please add your full name." }, { status: 400 });
  if (!isValidPhone(phone)) {
    return NextResponse.json({ error: "Please add a valid mobile number." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
  }
  if (paymentMethod === "cod" && !addressLine) {
    return NextResponse.json({ error: "Please add your delivery address." }, { status: 400 });
  }
  if (!city) return NextResponse.json({ error: "Please add your city." }, { status: 400 });
  if (!isIndiaState(state)) {
    return NextResponse.json({ error: "Please choose a valid state." }, { status: 400 });
  }
  if (!isValidPincode(pincode)) {
    return NextResponse.json({ error: "Please add a valid 6-digit PIN code." }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? (body.items as IncomingItem[]) : [];
  if (!rawItems.length) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }
  if (rawItems.length > 40) {
    return NextResponse.json({ error: "That is too many items for one order." }, { status: 400 });
  }

  const slugs = rawItems
    .map((item) => (typeof item.productSlug === "string" ? item.productSlug : ""))
    .filter(Boolean);
  const products = await getProductsBySlugs(slugs);
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  const items: OrderItem[] = [];

  for (const raw of rawItems) {
    const slug = typeof raw.productSlug === "string" ? raw.productSlug : "";
    if (slug) {
      const product = bySlug.get(slug);
      if (!product) {
        return NextResponse.json(
          { error: "One of the products in your cart is no longer available. Please refresh and try again." },
          { status: 400 },
        );
      }

      const quantity = int(raw.quantity);
      if (quantity < 1 || quantity > 10) {
        return NextResponse.json({ error: "Please choose a quantity between 1 and 10." }, { status: 400 });
      }

      const size = text(raw.size, 10);
      if (product.sizes.length && !product.sizes.includes(size)) {
        return NextResponse.json(
          { error: `Please choose a valid size for ${product.name}.` },
          { status: 400 },
        );
      }

      items.push({
        name: product.name,
        price: product.price,
        quantity,
        productSlug: product.slug,
        size: size || undefined,
      });
      continue;
    }

    const name = text(raw.name, 120);
    const extra = EXTRAS.find((entry) => entry.name === name);
    if (!extra) {
      return NextResponse.json({ error: "One of the items in your cart is not available." }, { status: 400 });
    }
    const quantity = Math.min(10, Math.max(1, int(raw.quantity) || 1));
    items.push({ name: extra.name, price: extra.price, quantity });
  }

  if (!items.length) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = paymentMethod === "pickup" ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const supabase = getPublicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Orders are not connected yet. Please call or WhatsApp us to order." },
      { status: 503 },
    );
  }

  const orderReference = reference();
  const { error } = await supabase.from("orders").insert({
    reference: orderReference,
    customer_name: customerName,
    phone,
    email: email || null,
    address_line: addressLine,
    city,
    state,
    pincode,
    notes: notes || null,
    items,
    subtotal,
    delivery_fee: deliveryFee,
    total,
    payment_method: paymentMethod,
  });

  if (error) {
    console.error("Could not create order", error.message);
    return NextResponse.json(
      { error: "Could not place your order. Please call or WhatsApp us instead." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, reference: orderReference, subtotal, deliveryFee, total });
}
