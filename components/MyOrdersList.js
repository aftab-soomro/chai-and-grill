"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import StatusBadge, { PaymentBadge } from "@/components/StatusBadge";
import { api } from "@/lib/fetcher";
import { ACTIVE_STATUSES } from "@/lib/constants";
import { formatDateTime, formatPrice, itemLabel } from "@/lib/utils";
import { ArrowRightIcon, ReceiptIcon, RefreshIcon, Spinner } from "@/components/icons";

export default function MyOrdersList({ initialOrders }) {
  const toast = useToast();
  const { refresh } = useCart();
  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState(null); // "<orderId>:reorder" or "<orderId>:cancel"
  const [toCancel, setToCancel] = useState(null);

  if (orders.length === 0) {
    return (
      <EmptyState icon={ReceiptIcon} title="No orders yet" text="Your orders will appear here, with live tracking for anything on its way.">
        <Link href="/menu" className="btn btn-primary">Order something tasty</Link>
      </EmptyState>
    );
  }

  async function reorder(order) {
    setBusy(`${order.id}:reorder`);
    try {
      const data = await api(`/api/orders/${order.id}/reorder`, { method: "POST" });
      await refresh();
      const skippedNote = data.skipped.length ? ` (${data.skipped.join(", ")} not available)` : "";
      toast.success(`Added ${data.added.length} item${data.added.length === 1 ? "" : "s"} to your cart${skippedNote}`, {
        action: { label: "Go to cart", href: "/cart" },
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(null);
    }
  }

  async function confirmCancel() {
    const order = toCancel;
    setBusy(`${order.id}:cancel`);
    try {
      const data = await api(`/api/orders/${order.id}/cancel`, { method: "POST" });
      setOrders((list) => list.map((item) => (item.id === order.id ? data.order : item)));
      toast.success(`Order ${order.orderNumber} cancelled`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(null);
      setToCancel(null);
    }
  }

  return (
    <>
      <ul className="space-y-4">
        {orders.map((order) => {
          const active = ACTIVE_STATUSES.includes(order.status);
          const summary = order.items.map((item) => `${item.quantity} × ${itemLabel(item.name, item.variantName)}`).join(", ");
          return (
            <li key={order.id} className={`card p-5 sm:p-6 ${active ? "ring-2 ring-grill-200" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-chai-900">{order.orderNumber}</h2>
                    <StatusBadge status={order.status} />
                    <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
                  </div>
                  <p className="mt-1 text-xs text-chai-500">{formatDateTime(order.createdAt)}</p>
                </div>
                <p className="text-lg font-extrabold text-chai-900">{formatPrice(order.total)}</p>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-chai-700">{summary}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link href={`/orders/${order.id}`} className={`btn btn-sm ${active ? "btn-primary" : "btn-outline"}`}>
                  {active ? "Track live" : "View details"} <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => reorder(order)}
                  disabled={busy !== null}
                  className="btn btn-outline btn-sm"
                >
                  {busy === `${order.id}:reorder` ? <Spinner /> : <RefreshIcon className="h-4 w-4" />}
                  Reorder
                </button>
                {order.status === "RECEIVED" && (
                  <button
                    type="button"
                    onClick={() => setToCancel(order)}
                    disabled={busy !== null}
                    className="btn btn-ghost btn-sm text-red-700"
                  >
                    Cancel order
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title={`Cancel order ${toCancel?.orderNumber ?? ""}?`}
        message="The kitchen hasn't started yet, so you can still cancel. This can't be undone."
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep my order"
        busy={busy?.endsWith(":cancel")}
        onCancel={() => setToCancel(null)}
        onConfirm={confirmCancel}
      />
    </>
  );
}
