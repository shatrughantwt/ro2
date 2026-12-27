import { createClient } from "@/lib/supabase/server";

export type MediaAsset = { name: string; path: string; url: string; size: number; updatedAt: string; mimeType: string };
export type AdminDirectoryUser = { id: string; email: string | null; fullName: string | null; role: string | null; active: boolean; createdAt: string };

export async function getAdminDirectory(): Promise<AdminDirectoryUser[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id,email,full_name,role,active,created_at").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({ id: row.id, email: row.email, fullName: row.full_name, role: row.role, active: row.active, createdAt: row.created_at }));
}

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const supabase = await createClient();
  const folders = ["general", "gym", "blog", "shop"];
  const results = await Promise.all(folders.map((folder) => supabase.storage.from("site-media").list(folder, { limit: 100, sortBy: { column: "updated_at", order: "desc" } })));
  const error = results.find((result) => result.error)?.error;
  if (error) throw new Error(error.message);
  return results.flatMap((result, index) => (result.data ?? []).filter((item) => item.id && item.name).map((item) => {
    const path = `${folders[index]}/${item.name}`;
    const { data } = supabase.storage.from("site-media").getPublicUrl(path);
    return { name: item.name, path, url: data.publicUrl, size: Number(item.metadata?.size ?? 0), updatedAt: item.updated_at ?? item.created_at ?? "", mimeType: String(item.metadata?.mimetype ?? "") };
  }));
}
