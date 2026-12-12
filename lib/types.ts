export type BlogIcon =
  | "dumbbell"
  | "kettle"
  | "mat"
  | "watch"
  | "bowl"
  | "tee"
  | "bottle";

export type PostSection = {
  heading: string;
  text: string;
  bullets?: string[];
};

export type Faq = {
  question: string;
  answer: string;
};

export type PostInline = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

export type PostContentBlock = {
  type: "paragraph" | "heading" | "quote" | "bulletList" | "orderedList" | "image";
  text?: PostInline[];
  items?: PostInline[][];
  level?: 2 | 3;
  src?: string;
  alt?: string;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  category: string;
  blurb: string;
  short: string;
  intro: string[];
  sections: PostSection[];
  contentJson?: PostContentBlock[];
  coverImageUrl?: string;
  faqs: Faq[];
  icon: BlogIcon;
  tone: number;
  published: boolean;
  publishedAt: string;
  readMinutes: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  audience: "Men" | "Women" | "Unisex";
  garment: string;
  color: string;
  price: number;
  compareAt: number;
  sizes: string[];
  active: boolean;
  sortOrder: number;
};

export type OrderItem = {
  name: string;
  price: number;
  quantity: number;
  productSlug?: string;
  size?: string;
};

export type Order = {
  id: string;
  reference: string;
  customerName: string;
  phone: string;
  email: string | null;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: "cod" | "pickup";
  status: "new" | "confirmed" | "packed" | "delivered" | "cancelled";
  createdAt: string;
};

export type Message = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  interest: string | null;
  message: string | null;
  status: "new" | "read" | "archived";
  createdAt: string;
};

export type ContactPayload = {
  name: string;
  phone: string;
  email: string;
  interest: string;
  message: string;
};
