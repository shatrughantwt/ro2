import { saveAdminProfile, updateAdminPassword } from "@/lib/actions/admin-settings";
import { getAdminUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const roleLabel: Record<string, string> = { super_admin: "Super Admin", blog_editor: "Blog Editor", shop_manager: "Shop Manager", gym_editor: "Gym Editor" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const [admin, params] = await Promise.all([getAdminUser(), searchParams]);
  if (!admin) return null;
  const errors: Record<string, string> = { name: "Enter a name up to 100 characters.", profile: "Could not save your profile.", password_length: "Choose a password with at least 10 characters.", password_match: "The passwords do not match.", password: "Could not update your password. Try again." };
  return <div className="adm admin-settings-page"><div className="admin-module-heading"><div><span className="admin-eyebrow">ACCOUNT</span><h2>Settings</h2><p className="meta">Your profile and account security.</p></div></div>
    {params.error ? <p className="err" role="alert">{errors[params.error] ?? "The update failed."}</p> : null}{params.saved ? <p className="media-notice">{params.saved === "password" ? "Password updated." : "Profile updated."}</p> : null}
    <section className="admin-settings-card"><div className="admin-settings-title"><div><h3>Profile</h3><p>Update the name shown in the admin workspace.</p></div></div><form action={saveAdminProfile} className="admin-settings-form"><label>Full name<input className="field" type="text" name="full_name" required maxLength={100} defaultValue={admin.profile.full_name ?? ""}/></label><label>Email<input className="field" type="email" value={admin.email ?? ""} readOnly/></label><label>Permission role<input className="field" value={roleLabel[admin.profile.role] ?? admin.profile.role} readOnly/></label><button className="btn" type="submit">Save profile</button></form></section>
    <section className="admin-settings-card"><div className="admin-settings-title"><div><h3>Security</h3><p>Set a new password for this account. Use at least 10 characters.</p></div></div><form action={updateAdminPassword} className="admin-settings-form security-form"><label>New password<input className="field" type="password" name="password" required minLength={10} autoComplete="new-password"/></label><label>Confirm password<input className="field" type="password" name="confirm_password" required minLength={10} autoComplete="new-password"/></label><button className="btn" type="submit">Update password</button></form></section>
  </div>;
}
