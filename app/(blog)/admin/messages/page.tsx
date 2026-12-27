import Link from "next/link";
import { updateMessageStatus } from "@/lib/actions/status";
import { getMessages } from "@/lib/data/messages";
import type { Message } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { CardSelect } from "@/components/ui/CardSelect";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const STATUSES: Message["status"][] = ["new", "read", "archived"];

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "gym")) redirect("/admin?access=denied");
  const params = await searchParams;
  let messages: Message[] = [];
  let loadError = "";

  try {
    messages = await getMessages();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Could not load messages.";
  }

  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Messages</h1>
          <p className="meta">Enquiries sent from the home page contact form.</p>
        </div>
        <Link className="btn ghost" href="/admin">
          Back to posts
        </Link>
      </div>

      {params.error === "update_failed" ? (
        <p className="err" role="alert">Could not update the message status. Try again.</p>
      ) : null}

      {loadError ? (
        <p className="err" role="alert">
          {loadError}
        </p>
      ) : null}

      <div className="rows">
        {messages.length ? (
          messages.map((message) => (
            <article className="order-card" key={message.id}>
              <div className="order-head">
                <div>
                  <strong>{message.name}</strong>
                  <span className="meta"> · {formatDateTime(message.createdAt)}</span>
                </div>
                <span className={`badge badge-${message.status}`}>{message.status}</span>
              </div>

              <div className="order-grid">
                <div>
                  <p className="order-label">Contact</p>
                  <p>
                    {message.phone || "No phone"}
                    {message.email ? (
                      <>
                        <br />
                        {message.email}
                      </>
                    ) : null}
                  </p>
                </div>
                <div>
                  <p className="order-label">Interested in</p>
                  <p>{message.interest || "General enquiry"}</p>
                </div>
                <div>
                  <p className="order-label">Message</p>
                  <p>{message.message || "—"}</p>
                </div>
              </div>

              <form action={updateMessageStatus} className="status-form">
                <input type="hidden" name="id" value={message.id} />
                <CardSelect label="Status" name="status" defaultValue={message.status} options={STATUSES.map((status) => ({ value: status, label: status }))} />
                <button className="btn sm" type="submit">
                  Update
                </button>
              </form>
            </article>
          ))
        ) : (
          <p className="rowitem">No messages yet.</p>
        )}
      </div>
    </div>
  );
}
