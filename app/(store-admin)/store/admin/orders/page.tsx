import Link from "next/link";
import { updateOrderStatus } from "@/lib/actions/status";
import { getOrders } from "@/lib/data/orders";
import type { Order } from "@/lib/types";
import { formatDateTime, formatINR } from "@/lib/utils";
import { CardSelect } from "@/components/ui/CardSelect";
import { getAdminUser, canManageRole } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const STATUSES: Order["status"][] = ["new", "confirmed", "packed", "delivered", "cancelled"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await getAdminUser();
  if (!admin || !canManageRole(admin.profile.role, "shop")) redirect("/admin?access=denied");
  const params = await searchParams;
  let orders: Order[] = [];
  let loadError = "";

  try {
    orders = await getOrders();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Could not load orders.";
  }

  return (
    <div className="adm">
      <div className="head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Orders</h1>
          <p className="meta">Cash on delivery and store pickup requests from the shop.</p>
        </div>
        <Link className="btn ghost" href="/store/admin">
          Store overview
        </Link>
      </div>

      {params.error === "update_failed" ? (
        <p className="err" role="alert">Could not update the order status. Try again.</p>
      ) : null}

      {loadError ? (
        <p className="err" role="alert">
          {loadError}
        </p>
      ) : null}

      <div className="rows">
        {orders.length ? (
          orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-head">
                <div>
                  <strong>{order.reference}</strong>
                  <span className="meta">
                    {" "}
                    · {formatDateTime(order.createdAt)} ·{" "}
                    {order.paymentMethod === "pickup" ? "Store pickup" : "Cash on delivery"}
                  </span>
                </div>
                <span className={`badge badge-${order.status}`}>{order.status}</span>
              </div>

              <div className="order-grid">
                <div>
                  <p className="order-label">Customer</p>
                  <p>
                    {order.customerName}
                    <br />
                    {order.phone}
                    {order.email ? (
                      <>
                        <br />
                        {order.email}
                      </>
                    ) : null}
                  </p>
                </div>
                <div>
                  <p className="order-label">Delivery</p>
                  <p>
                    {order.addressLine}
                    <br />
                    {order.city}, {order.state} {order.pincode}
                  </p>
                  {order.notes ? <p className="meta">Notes: {order.notes}</p> : null}
                </div>
                <div>
                  <p className="order-label">Items</p>
                  <ul className="order-items">
                    {order.items.map((item, index) => (
                      <li key={`${order.id}-${index}`}>
                        {item.quantity} × {item.name}
                        {item.size ? ` (${item.size})` : ""} — {formatINR(item.price * item.quantity)}
                      </li>
                    ))}
                  </ul>
                  <p className="meta">
                    Subtotal {formatINR(order.subtotal)} · Delivery{" "}
                    {order.deliveryFee ? formatINR(order.deliveryFee) : "Free"} ·{" "}
                    <strong style={{ color: "var(--fg)" }}>Total {formatINR(order.total)}</strong>
                  </p>
                </div>
              </div>

              <form action={updateOrderStatus} className="status-form">
                <input type="hidden" name="id" value={order.id} />
                <CardSelect label="Status" name="status" defaultValue={order.status} options={STATUSES.map((status) => ({ value: status, label: status }))} />
                <button className="btn sm" type="submit">
                  Update
                </button>
              </form>
            </article>
          ))
        ) : (
          <p className="rowitem">No orders yet.</p>
        )}
      </div>
    </div>
  );
}
