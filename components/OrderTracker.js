"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import OrderStepper from "@/components/OrderStepper";
import StatusBadge, { PaymentBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { FINAL_STATUSES, STATUS_LABELS, TRACKING_POLL_MS } from "@/lib/constants";
import { formatDateTime, formatPrice, formatTime, itemLabel } from "@/lib/utils";
import { AlertIcon, MapPinIcon, PhoneIcon } from "@/components/icons";

const STATUS_MESSAGES = {
  RECEIVED: "We've got your order and will start cooking in a few minutes.",
  PREPARING: "Your food is on the grill right now.",
  OUT_FOR_DELIVERY: "Our rider is on the way to you.",
  DELIVERED: "Delivered — enjoy your meal!",
  CANCELLED: "This order was cancelled.",
};

// Live tracking: polls GET /api/orders/:id every 5 seconds (serverless-friendly, no websockets)
// and stops as soon as the order is DELIVERED or CANCELLED.
export default function OrderTracker({ initialOrder, isOwner, restaurantPhone }) {
  const toast = useToast();
  const [order, setOrder] = useState(initialOrder);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [connectionLost, setConnectionLost] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const knownStatus = useRef(initialOrder.status);
  const isFinal = FINAL_STATUSES.includes(order.status);

  useEffect(() => {
    if (isFinal) return undefined; // nothing will change any more — stop polling

    let active = true;
    async function poll() {
      if (document.hidden) return; // save requests while the tab is in the background
      try {
        const data = await api(`/api/orders/${initialOrder.id}`);
        if (!active) return;
        if (data.order.status !== knownStatus.current) {
          knownStatus.current = data.order.status;
          toast.info(`Order ${data.order.orderNumber}: ${STATUS_LABELS[data.order.status]}`);
        }
        setOrder(data.order);
        setLastUpdated(new Date());
        setConnectionLost(false);
      } catch {
        if (active) setConnectionLost(true);
      }
    }

    const timer = setInterval(poll, TRACKING_POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [initialOrder.id, isFinal, toast]);

  async function cancelOrder() {
    setCancelling(true);
    try {
      const data = await api(`/api/orders/${order.id}/cancel`, { method: "POST" });
      knownStatus.current = data.order.status;
      setOrder(data.order);
      toast.success(`Order ${data.order.orderNumber} cancelled`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCancelling(false);
      setConfirmCancel(false);
    }
  }

  const canCancel = isOwner && order.status === "RECEIVED";
  const awaitingPayment = isOwner && order.paymentMethod === "ONLINE" && order.paymentStatus === "PENDING" && order.status !== "CANCELLED";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <section className="card p-6 sm:p-8" aria-labelledby="tracking-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Order {order.orderNumber}</p>
            <h1 id="tracking-title" className="mt-2 font-display text-3xl font-semibold text-chai-950">
              {STATUS_LABELS[order.status]}
            </h1>
            <p className="mt-2 text-chai-600">{STATUS_MESSAGES[order.status]}</p>
          </div>
          {isFinal ? (
            <StatusBadge status={order.status} />
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
              Live{lastUpdated ? ` · updated ${formatTime(lastUpdated)}` : " · updates every 5 s"}
            </span>
          )}
        </div>

        <div className="mt-8" aria-live="polite">
          <OrderStepper status={order.status} statusHistory={order.statusHistory} />
        </div>

        {connectionLost && (
          <p role="alert" className="mt-6 flex items-center gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
            <AlertIcon className="h-5 w-5" /> Connection lost — we&apos;ll keep retrying automatically.
          </p>
        )}

        {awaitingPayment && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <AlertIcon className="h-5 w-5 shrink-0" />
            <p className="flex-1 text-sm font-medium">Online payment pending for this order.</p>
            <Link href={`/orders/${order.id}/pay`} className="btn btn-dark btn-sm">Pay now</Link>
          </div>
        )}
        {order.status === "CANCELLED" && order.paymentStatus === "PAID" && order.paymentMethod === "ONLINE" && (
          <p className="mt-6 rounded-2xl bg-cream-100 p-4 text-sm text-chai-700">
            Your online payment ({order.paymentRef}) will be refunded to the original payment method.
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3 border-t border-chai-100 pt-6">
          {canCancel && (
            <button type="button" onClick={() => setConfirmCancel(true)} className="btn btn-outline text-red-700">
              Cancel order
            </button>
          )}
          <a href={`tel:${restaurantPhone}`} className="btn btn-outline">
            <PhoneIcon className="h-4 w-4" /> Call the restaurant
          </a>
          {isOwner && (
            <Link href="/orders" className="btn btn-ghost">All my orders</Link>
          )}
        </div>
        {isOwner && order.status !== "RECEIVED" && order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
          <p className="mt-3 text-xs text-chai-500">The kitchen has started, so this order can no longer be cancelled online.</p>
        )}
      </section>

      <aside className="card p-6" aria-labelledby="summary-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="summary-title" className="text-lg font-bold">Order summary</h2>
          <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
        </div>
        <p className="mt-1 text-xs text-chai-500">Placed {formatDateTime(order.createdAt)}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={`${item.menuItemId}-${item.variantName}-${item.name}`} className="flex justify-between gap-3">
              <span className="text-chai-700">{item.quantity} × {itemLabel(item.name, item.variantName)}</span>
              <span className="shrink-0 font-semibold">{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-chai-100 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-chai-600">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-chai-600">Delivery</dt><dd>{order.deliveryCharge === 0 ? "Free" : formatPrice(order.deliveryCharge)}</dd></div>
          <div className="flex justify-between pt-1 text-base font-extrabold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
        <div className="mt-5 flex gap-3 rounded-2xl bg-cream-100 p-4 text-sm">
          <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-grill-700" />
          <div>
            <p className="font-bold">{order.customer.name}</p>
            <p className="text-chai-700">{order.customer.phone}{order.customer.altPhone ? ` · ${order.customer.altPhone}` : ""}</p>
            <p className="text-chai-700">{order.customer.address}, {order.customer.streetAddress}</p>
            {order.customer.notes && <p className="mt-1 text-chai-500">Note: {order.customer.notes}</p>}
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmCancel}
        title={`Cancel order ${order.orderNumber}?`}
        message="The kitchen hasn't started yet, so you can still cancel. This can't be undone."
        confirmLabel="Yes, cancel order"
        cancelLabel="Keep my order"
        busy={cancelling}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={cancelOrder}
      />
    </div>
  );
}
