import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { mapOrder } from "./mappers";

const ORDER_COLUMNS =
  "id, reference, customer_name, phone, email, address_line, city, state, pincode, notes, items, subtotal, delivery_fee, total, payment_method, status, created_at";

export async function getOrders(): Promise<Order[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapOrder);
}

export async function getOrderStats(): Promise<{ new: number; total: number }> {
  const supabase = await createClient();
  const [fresh, all] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);

  if (fresh.error) throw new Error(fresh.error.message);
  if (all.error) throw new Error(all.error.message);
  return { new: fresh.count ?? 0, total: all.count ?? 0 };
}
