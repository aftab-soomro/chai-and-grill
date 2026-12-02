"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { PaymentBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { BOARD_POLL_MS, NEXT_STATUS_ACTIONS, STATUS_FLOW, STATUS_LABELS } from "@/lib/constants";
import { formatPrice, formatTime, itemLabel, timeAgo } from "@/lib/utils";
import { AlertIcon, ArrowRightIcon, MapPinIcon, PhoneIcon, RefreshIcon, Spinner } from "@/components/icons";

const COLUMNS = [
  { status: "RECEIVED", title: "New orders", tone: "border-sky-300 bg-sky-50" },
  { status: "PREPARING", title: "In the kitchen", tone: "border-amber-300 bg-amber-50" },
  { status: "OUT_FOR_DELIVERY", title: "On the way", tone: "border-violet-300 bg-violet-50" },
  { status: "DELIVERED", title: "Delivered", tone: "border-emerald-300 bg-emerald-50" },
  { status: "CANCELLED", title: "Cancelled", tone: "border-red-300 bg-red-50" },
];
const FINISHED_LIMIT = 12; // delivered/cancelled columns only show the latest few
const HIGHLIGHT_MS = 2 * 60 * 1000;

function nextStatusOf(status) {
  const index = STATUS_FLOW.indexOf(status);
  return index >= 0 ? STATUS_FLOW[index + 1] : undefined;
}

// Kitchen board: refreshes every 10 seconds and highlights orders that arrived since the last look.
export default function OrdersBoard() {
  const toast = useToast();
  const [orders, setOrders] = useState(null); // null = first load
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [newOrders, setNewOrders] = useState({}); // { [orderId]: timeFirstSeen }
  const [lastUpdated, setLastUpdated] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const knownIds = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await api("/api/admin/orders?limit=150");
      const now = Date.now();
      if (knownIds.current) {
        const fresh = data.orders.filter((order) => !knownIds.current.has(order.id));
        if (fresh.length > 0) {
          toast.info(fresh.length === 1 ? `New order ${fresh[0].orderNumber} received!` : `${fresh.length} new orders received!`);
          setNewOrders((current) => ({ ...current, ...Object.fromEntries(fresh.map((order) => [order.id, now])) }));
        }
      } else {
        // First load: treat untouched orders from the last 10 minutes as new.
        const recent = data.orders.filter(
          (order) => order.status === "RECEIVED" && now - new Date(order.createdAt).getTime() < 10 * 60 * 1000
        );
        setNewOrders(Object.fromEntries(recent.map((order) => [order.id, now])));
      }
      // Highlights fade out after two minutes.
      setNewOrders((current) =>
        Object.fromEntries(Object.entries(current).filter(([, seenAt]) => now - seenAt < HIGHLIGHT_MS))
      );
      knownIds.current = new Set(data.orders.map((order) => order.id));
      setOrders(data.orders);
      setLastUpdated(new Date());
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [toast]);

  useEffect(() => {
    load();
    const timer = setInterval(load, BOARD_POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  // Show the number of new orders in the browser tab title.
  useEffect(() => {
    const count = Object.keys(newOrders).length;
    document.title = count > 0 ? `(${count}) New orders · Chai & Grill` : "Orders board · Admin · Chai & Grill";
  }, [newOrders]);

  function forget(orderId) {
    setNewOrders((current) => {
      const copy = { ...current };
      delete copy[orderId];
      return copy;
    });
  }

  async function updateStatus(order, status) {
    setBusyId(order.id);
    try {
      const data = await api(`/api/admin/orders/${order.id}/status`, { method: "PATCH", body: { status } });
      setOrders((list) => list.map((item) => (item.id === order.id ? data.order : item)));
      forget(order.id);
      toast.success(`${order.orderNumber} → ${STATUS_LABELS[status]}`);
    } catch (updateError) {
      toast.error(updateError.message);
      load();
    } finally {
      setBusyId(null);
    }
  }

  if (orders === null) {
    return error ? (
      <BoardError message={error} onRetry={load} />
    ) : (
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5" role="status" aria-label="Loading orders">
        {COLUMNS.map((column) => (
          <div key={column.status} className="skeleton h-72 rounded-3xl" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-chai-950">Orders board</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-chai-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
            Auto-refreshes every 10 seconds{lastUpdated ? ` · last update ${formatTime(lastUpdated)}` : ""}
          </p>
        </div>
        <button type="button" onClick={load} className="btn btn-outline btn-sm">
          <RefreshIcon className="h-4 w-4" /> Refresh now
        </button>
      </div>

      {error && <BoardError message={error} onRetry={load} />}

      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0">
        {COLUMNS.map((column) => {
          const all = orders.filter((order) => order.status === column.status);
          const finished = column.status === "DELIVERED" || column.status === "CANCELLED";
          const shown = finished ? all.slice(0, FINISHED_LIMIT) : [...all].reverse(); // oldest active first
          return (
            <section
              key={column.status}
              aria-labelledby={`col-${column.status}`}
              className="w-[290px] shrink-0 snap-start rounded-3xl bg-white/70 p-3 ring-1 ring-chai-100 xl:w-auto"
            >
              <header className={`mb-3 flex items-center justify-between rounded-2xl border-l-4 px-3 py-2 ${column.tone}`}>
                <h2 id={`col-${column.status}`} className="text-sm font-bold text-chai-900">{column.title}</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-chai-700">{all.length}</span>
              </header>

              {shown.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-chai-200 p-4 text-center text-xs text-chai-500">No orders</p>
              ) : (
                <ul className="space-y-3">
                  {shown.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      isNew={Boolean(newOrders[order.id])}
                      busy={busyId === order.id}
                      disabled={busyId !== null}
                      onAdvance={() => updateStatus(order, nextStatusOf(order.status))}
                      onCancel={() => setToCancel(order)}
                      onSeen={() => forget(order.id)}
                    />
                  ))}
                </ul>
              )}
              {finished && all.length > shown.length && (
                <p className="mt-3 text-center text-xs text-chai-500">Showing latest {shown.length} of {all.length}</p>
              )}
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title={`Cancel order ${toCancel?.orderNumber ?? ""}?`}
        message="The customer will see the order as cancelled and the stock will be returned to the menu."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        busy={busyId === toCancel?.id}
        onCancel={() => setToCancel(null)}
        onConfirm={async () => {
          await updateStatus(toCancel, "CANCELLED");
          setToCancel(null);
        }}
      />
    </div>
  );
}

function OrderCard({ order, isNew, busy, disabled, onAdvance, onCancel, onSeen }) {
  const next = nextStatusOf(order.status);
  const canCancel = order.status !== "DELIVERED" && order.status !== "CANCELLED";

  return (
    <li
      onMouseEnter={isNew ? onSeen : undefined}
      className={`rounded-2xl bg-white p-4 shadow-card ring-1 transition ${
        isNew ? "animate-fade-up ring-2 ring-grill-500" : "ring-chai-100"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-extrabold whitespace-nowrap text-chai-900">
            {order.orderNumber}
            {isNew && <span className="rounded-full bg-grill-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-chai-950 uppercase">New</span>}
          </p>
          <p className="text-xs text-chai-500">
            {formatTime(order.createdAt)} · {timeAgo(order.createdAt)}
          </p>
        </div>
        <p className="shrink-0 font-extrabold whitespace-nowrap text-chai-900">{formatPrice(order.total)}</p>
      </div>

      <ul className="mt-3 space-y-0.5 text-sm text-chai-800">
        {order.items.map((item) => (
          <li key={`${item.menuItemId}-${item.variantName}-${item.name}`}>
            <span className="font-bold">{item.quantity}×</span> {itemLabel(item.name, item.variantName)}
          </li>
        ))}
      </ul>

      {order.customer.notes && (
        <p className="mt-2 flex gap-1.5 rounded-xl bg-amber-50 p-2 text-xs text-amber-900">
          <AlertIcon className="h-4 w-4 shrink-0" /> {order.customer.notes}
        </p>
      )}

      <div className="mt-3 space-y-1 border-t border-chai-100 pt-3 text-xs text-chai-700">
        <p className="font-semibold text-chai-900">{order.customer.name}</p>
        <a href={`tel:${order.customer.phone}`} className="flex items-center gap-1.5 hover:text-grill-700">
          <PhoneIcon className="h-3.5 w-3.5" /> {order.customer.phone}
          {order.customer.altPhone ? ` / ${order.customer.altPhone}` : ""}
        </a>
        <p className="flex gap-1.5">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0" /> {order.customer.address}, {order.customer.streetAddress}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
        <Link href={`/orders/${order.id}`} className="text-xs font-semibold text-grill-700 hover:underline">
          Details
        </Link>
      </div>

      {(next || canCancel) && (
        <div className="mt-3 flex flex-col gap-2">
          {next && (
            <button type="button" onClick={onAdvance} disabled={disabled} className="btn btn-primary btn-sm w-full">
              {busy ? <Spinner /> : null}
              {NEXT_STATUS_ACTIONS[order.status]} <ArrowRightIcon className="h-4 w-4" />
            </button>
          )}
          {canCancel && (
            <button type="button" onClick={onCancel} disabled={disabled} className="btn btn-ghost btn-sm w-full text-red-700">
              Cancel order
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function BoardError({ message, onRetry }) {
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <AlertIcon className="h-5 w-5" />
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onRetry} className="btn btn-outline btn-sm">Try again</button>
    </div>
  );
}
