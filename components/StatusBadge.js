import { STATUS_LABELS } from "@/lib/constants";

const STATUS_STYLES = {
  RECEIVED: "bg-sky-100 text-sky-900 ring-sky-200",
  PREPARING: "bg-amber-100 text-amber-900 ring-amber-200",
  OUT_FOR_DELIVERY: "bg-violet-100 text-violet-900 ring-violet-200",
  DELIVERED: "bg-emerald-100 text-emerald-900 ring-emerald-200",
  CANCELLED: "bg-red-100 text-red-900 ring-red-200",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PaymentBadge({ method, status }) {
  const paid = status === "PAID";
  const label =
    method === "COD" ? (paid ? "Cash collected" : "Cash on delivery") : paid ? "Paid online" : "Online · unpaid";
  const style = paid
    ? "bg-emerald-50 text-emerald-900 ring-emerald-200"
    : method === "COD"
      ? "bg-cream-200 text-chai-800 ring-chai-200"
      : "bg-amber-50 text-amber-900 ring-amber-300";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}
