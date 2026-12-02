import { formatPrice } from "@/lib/utils";

// Subtotal / delivery / total box used by the cart and checkout pages.
// The numbers always come from the server.
export default function OrderSummary({ subtotal, deliveryCharge, total, freeDeliveryAbove, title = "Order summary", children }) {
  const remaining = freeDeliveryAbove - subtotal;
  const progress = freeDeliveryAbove > 0 ? Math.min(100, Math.round((subtotal / freeDeliveryAbove) * 100)) : 100;

  return (
    <div className="card p-6">
      <h2 className="text-lg font-bold text-chai-900">{title}</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-chai-600">Subtotal</dt>
          <dd className="font-semibold text-chai-900">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-chai-600">Delivery</dt>
          <dd className="font-semibold text-chai-900">
            {deliveryCharge === 0 && subtotal > 0 ? <span className="text-emerald-700">Free</span> : formatPrice(deliveryCharge)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-chai-100 pt-3 text-base">
          <dt className="font-bold text-chai-900">Total</dt>
          <dd className="font-extrabold text-chai-900">{formatPrice(total)}</dd>
        </div>
      </dl>

      {subtotal > 0 && remaining > 0 && (
        <div className="mt-5 rounded-2xl bg-grill-50 p-3.5">
          <p className="text-xs text-grill-900">
            Add <strong>{formatPrice(remaining)}</strong> more for <strong>free delivery</strong>.
          </p>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-grill-100"
            role="progressbar"
            aria-label="Progress towards free delivery"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-grill-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      {subtotal > 0 && remaining <= 0 && (
        <p className="mt-5 rounded-2xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
          You&apos;ve unlocked free delivery!
        </p>
      )}
      {children}
    </div>
  );
}
