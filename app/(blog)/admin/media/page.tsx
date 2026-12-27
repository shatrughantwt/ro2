import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { getMediaAssets } from "@/lib/data/media";
import { getAdminUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MediaLibraryPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login?next=/admin/media");
  const params = await searchParams;
  let assets = [];
  let loadFailed = false;
  try { assets = await getMediaAssets(); } catch { loadFailed = true; }
  return <div className="adm media-admin-page"><div className="media-page-heading"><div><span className="admin-eyebrow">ASSET MANAGEMENT</span><h2>Media library</h2><p className="meta">A shared home for files used across the gym, blog, and shop.</p></div><span className="media-count">{assets.length} files</span></div>{loadFailed ? <p className="err" role="alert">Could not load media. Apply the latest migration and check Supabase Storage.</p> : null}<MediaLibrary assets={assets} status={params.error ? "error" : params.saved ? "saved" : undefined}/></div>;
}
