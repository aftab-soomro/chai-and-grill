"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { formatPrice } from "@/lib/utils";
import { AlertIcon, CheckCircleIcon, InfoIcon, LockIcon, Spinner } from "@/components/icons";

// Simulated payment screen. The real work happens in POST /api/orders/:id/pay,
// which calls the (demo) payment gateway in lib/payment.js.
export default function PaymentPanel({ order }) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState("idle"); // idle → processing → success | error
  const [error, setError] = useState("");

  async function pay() {
    setState("processing");
    setError("");
    try {
      await api(`/api/orders/${order.id}/pay`, { method: "POST" });
      setState("success");
      toast.success("Payment successful (demo)");
      setTimeout(() => router.replace(`/orders/${order.id}/success`), 900);
    } catch (payError) {
      setError(payError.message);
      setState("error");
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div role="note" className="flex items-start gap-3 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 p-4 text-amber-950">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-bold">Demo payment — no real money</p>
          <p className="mt-0.5 text-sm">
            This is a simulated payment gateway for testing. No card details are needed and nothing is charged.
          </p>
        </div>
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="bg-chai-900 p-6 text-cream-50">
          <p className="text-sm text-cream-300">Amount to pay</p>
          <p className="mt-1 font-display text-4xl font-semibold">{formatPrice(order.total)}</p>
          <p className="mt-2 text-sm text-cream-300">
            Order {order.orderNumber} · {order.items.reduce((n, item) => n + item.quantity, 0)} items
          </p>
        </div>

        <div className="p-6">
          <div className="rounded-2xl bg-linear-to-br from-grill-600 to-grill-800 p-5 text-white shadow-card" aria-hidden="true">
            <div className="flex items-center justify-between text-xs font-bold tracking-widest uppercase opacity-90">
              <span>Demo card</span>
              <span>Chai &amp; Grill Pay</span>
            </div>
            <p className="mt-6 font-mono text-lg tracking-[0.2em]">4242 4242 4242 4242</p>
            <div className="mt-4 flex justify-between text-xs opacity-90">
              <span>{order.customer.name}</span>
              <span>12/30</span>
            </div>
          </div>

          {state === "error" && (
            <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {state === "success" ? (
            <p role="status" className="mt-6 flex items-center justify-center gap-2 rounded-full bg-emerald-50 py-3.5 font-bold text-emerald-800">
              <CheckCircleIcon className="h-5 w-5" /> Payment approved — redirecting…
            </p>
          ) : (
            <button type="button" onClick={pay} disabled={state === "processing"} className="btn btn-primary btn-lg mt-6 w-full">
              {state === "processing" ? (
                <>
                  <Spinner /> Processing payment…
                </>
              ) : (
                `Pay ${formatPrice(order.total)} now`
              )}
            </button>
          )}

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-chai-500">
            <LockIcon className="h-3.5 w-3.5" /> Simulated gateway · the kitchen already has your order
          </p>
          <p className="mt-5 text-center text-sm">
            <Link href={`/orders/${order.id}`} className="font-semibold text-grill-700 underline-offset-4 hover:underline">
              Pay later and track my order
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
