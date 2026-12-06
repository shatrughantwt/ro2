import { NextResponse } from "next/server";
import { getPublicClient } from "@/lib/supabase/public";
import { isValidEmail, isValidPhone } from "@/lib/utils";

type ContactPayload = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  interest?: unknown;
  message?: unknown;
  website?: unknown;
};

const recent = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const windowStart = now - 10 * 60 * 1000;
  const hits = (recent.get(key) ?? []).filter((time) => time > windowStart);
  if (hits.length >= 5) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  return false;
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field: real people leave it empty.
  if (text(body.website, 50)) return NextResponse.json({ ok: true });

  const name = text(body.name, 120);
  const phone = text(body.phone, 30);
  const email = text(body.email, 180);
  const interest = text(body.interest, 120);
  const message = text(body.message, 2000);

  if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  if (!isValidPhone(phone)) {
    return NextResponse.json({ error: "Please add a valid phone number." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please check your email address." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please call us instead, or try again in a few minutes." },
      { status: 429 },
    );
  }

  const supabase = getPublicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Messages are not connected yet. Please call or WhatsApp us instead." },
      { status: 503 },
    );
  }

  const { error } = await supabase.from("messages").insert({
    name,
    phone,
    email: email || null,
    interest: interest || null,
    message: message || null,
  });

  if (error) {
    console.error("Could not save contact message", error.message);
    return NextResponse.json(
      { error: "Could not send your message. Please call or WhatsApp us instead." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
