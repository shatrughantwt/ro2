import type { Faq, Message, Order, OrderItem, Post, PostContentBlock, PostSection, Product } from "@/lib/types";

type Row = Record<string, unknown>;

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);
const num = (value: unknown, fallback = 0) => (typeof value === "number" ? value : Number(value) || fallback);
const bool = (value: unknown, fallback = false) => (typeof value === "boolean" ? value : fallback);

export function mapPost(row: Row): Post {
  return {
    id: String(row.id),
    slug: str(row.slug),
    title: str(row.title),
    category: str(row.category),
    blurb: str(row.blurb),
    short: str(row.short),
    intro: Array.isArray(row.intro) ? (row.intro as string[]) : [],
    sections: Array.isArray(row.sections) ? (row.sections as PostSection[]) : [],
    contentJson: Array.isArray(row.content_json) ? (row.content_json as PostContentBlock[]) : [],
    coverImageUrl: str(row.cover_image_url),
    faqs: Array.isArray(row.faqs) ? (row.faqs as Faq[]) : [],
    icon: str(row.icon, "dumbbell") as Post["icon"],
    tone: num(row.tone),
    published: bool(row.published, true),
    publishedAt: str(row.published_at, new Date().toISOString()),
    readMinutes: num(row.read_minutes, 1),
  };
}

export function mapProduct(row: Row): Product {
  return {
    id: String(row.id),
    slug: str(row.slug),
    name: str(row.name),
    category: str(row.category),
    audience: str(row.audience, "Unisex") as Product["audience"],
    garment: str(row.garment, "tee"),
    color: str(row.color, "#22202a"),
    price: num(row.price),
    compareAt: num(row.compare_at, Math.round(num(row.price) * 1.5)),
    sizes: Array.isArray(row.sizes) ? (row.sizes as string[]) : [],
    active: bool(row.active, true),
    sortOrder: num(row.sort_order),
  };
}

export function mapOrder(row: Row): Order {
  return {
    id: String(row.id),
    reference: str(row.reference),
    customerName: str(row.customer_name),
    phone: str(row.phone),
    email: (row.email as string | null) ?? null,
    addressLine: str(row.address_line),
    city: str(row.city),
    state: str(row.state),
    pincode: str(row.pincode),
    notes: (row.notes as string | null) ?? null,
    items: Array.isArray(row.items) ? (row.items as OrderItem[]) : [],
    subtotal: num(row.subtotal),
    deliveryFee: num(row.delivery_fee),
    total: num(row.total),
    paymentMethod: str(row.payment_method, "cod") as Order["paymentMethod"],
    status: str(row.status, "new") as Order["status"],
    createdAt: str(row.created_at),
  };
}

export function mapMessage(row: Row): Message {
  return {
    id: String(row.id),
    name: str(row.name),
    phone: (row.phone as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    interest: (row.interest as string | null) ?? null,
    message: (row.message as string | null) ?? null,
    status: str(row.status, "new") as Message["status"],
    createdAt: str(row.created_at),
  };
}
