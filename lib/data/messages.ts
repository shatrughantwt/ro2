import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/lib/types";
import { mapMessage } from "./mappers";

const MESSAGE_COLUMNS = "id, name, phone, email, interest, message, status, created_at";

export async function getMessages(): Promise<Message[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapMessage);
}

export async function getMessageStats(): Promise<{ new: number; total: number }> {
  const supabase = await createClient();
  const [fresh, all] = await Promise.all([
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("messages").select("id", { count: "exact", head: true }),
  ]);

  if (fresh.error) throw new Error(fresh.error.message);
  if (all.error) throw new Error(all.error.message);
  return { new: fresh.count ?? 0, total: all.count ?? 0 };
}
