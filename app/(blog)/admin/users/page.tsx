import { inviteAdmin, updateAdminAccess } from "@/lib/actions/admin-users";
import { getAdminDirectory } from "@/lib/data/media";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

const roleOptions = [["super_admin", "Super Admin"], ["blog_editor", "Blog Editor"], ["shop_manager", "Shop Manager"], ["gym_editor", "Gym Editor"]] as const;

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ error?: string; invited?: string; saved?: string }> }) {
  try { await requireRole("super_admin"); } catch { return <section className="admin-settings-card"><h2>Super Admin access required</h2><p>Your account cannot manage users and permissions.</p></section>; }
  const params = await searchParams;
  let users = [];
  let loadError = false;
  try { users = await getAdminDirectory(); } catch { loadError = true; }
  const errorText: Record<string, string> = { service_key: "Set SUPABASE_SERVICE_ROLE_KEY on the server before inviting admins.", invite: "Supabase could not send the invite. Check the email and Auth email settings.", profile: "Invite sent, but the profile role could not be saved. Review the profile in Supabase.", self: "You cannot deactivate or demote your own account.", last_super: "Keep at least one active Super Admin.", invalid: "Enter a valid email, name, and role.", save: "Could not update this admin account." };
  return <div className="adm admin-users-page"><div className="admin-module-heading"><div><span className="admin-eyebrow">ACCESS CONTROL</span><h2>Users & permissions</h2><p className="meta">Invite administrators and assign access by workspace.</p></div><span className="media-count">{users.length} accounts</span></div>
    {params.error ? <p className="err" role="alert">{errorText[params.error] ?? "The action failed. Try again."}</p> : null}{params.invited ? <p className="media-notice">Invitation sent and access assigned.</p> : null}{params.saved ? <p className="media-notice">Admin access updated.</p> : null}{loadError ? <p className="err">Could not load admin accounts. Apply the role migration.</p> : null}
    <section className="admin-settings-card"><div className="admin-settings-title"><div><h3>Invite administrator</h3><p>Supabase Auth sends an invitation email. Add the service role key to the server environment.</p></div></div><form action={inviteAdmin} className="admin-invite-form"><label>Full name<input className="field" name="full_name" required maxLength={100}/></label><label>Email<input className="field" type="email" name="email" required autoComplete="off"/></label><label>Role<select className="field" name="role">{roleOptions.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="btn" type="submit">Send invite</button></form></section>
    <section className="admin-settings-card"><div className="admin-settings-title"><div><h3>Administrator accounts</h3><p>Inactive accounts cannot enter admin routes or update content.</p></div></div><div className="admin-user-list">{users.map((user) => <form action={updateAdminAccess} className="admin-user-row" key={user.id}><input type="hidden" name="id" value={user.id}/><div className="admin-user-person"><span className="admin-avatar">{(user.fullName || user.email || "A").slice(0,1).toUpperCase()}</span><span><strong>{user.fullName || "Unnamed admin"}</strong><small>{user.email}</small></span></div><label>Role<select className="field" name="role" defaultValue={user.role ?? "blog_editor"}>{roleOptions.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="admin-user-active"><input type="checkbox" name="active" defaultChecked={user.active}/> Active</label><button className="btn ghost sm" type="submit">Save</button></form>)}{!users.length && !loadError ? <p className="central-empty">No administrator profiles found.</p> : null}</div></section>
  </div>;
}
