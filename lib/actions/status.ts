"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const ORDER_STATUSES = ["new", "confirmed", "packed", "delivered", "cancelled"];
const MESSAGE_STATUSES = ["new", "read", "archived"];

export async function updateOrderStatus(formData: FormData) {
  await requireRole("shop");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !ORDER_STATUSES.includes(status)) redirect("/store/admin/orders");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    redirect("/store/admin/orders?error=update_failed");
  }
  revalidatePath("/store/admin/orders");
  redirect("/store/admin/orders");
}

export async function updateMessageStatus(formData: FormData) {
  await requireRole("gym");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !MESSAGE_STATUSES.includes(status)) redirect("/admin/messages");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    redirect("/admin/messages?error=update_failed");
  }
  revalidatePath("/admin/messages");
  redirect("/admin/messages");
}
