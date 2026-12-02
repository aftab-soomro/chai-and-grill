import Link from "next/link";
import StatusBadge, { PaymentBadge } from "@/components/StatusBadge";
import Confetti from "@/components/fx/Confetti";
import { requireUser } from "@/lib/auth";
import { buildOrderWhatsAppMessage, getBaseUrl, getOrderForPage } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import { buildWhatsAppLink, formatDateTime, formatPrice, itemLabel } from "@/lib/utils";
import { AlertIcon, ArrowRightIcon, ChatIcon, CheckIcon, MapPinIcon } from "@/components/icons";

export const metadata = { title: "Order placed" };

export default async function OrderSuccessPage({ params }) {
  const { id } = await params;
  const user = await requireUser({ redirectTo: `/orders/${id}/success` });
  const [order, settings, baseUrl] = await Promise.all([getOrderForPage(id, user), getSettings(), getBaseUrl()]);

  const trackingPath = `/orders/${order.id}`;
  const message = buildOrderWhatsAppMessage(order, {
    restaurantName: settings.restaurantName,
    trackingUrl: baseUrl ? `${baseUrl}${trackingPath}` : "",
  });
  const whatsappUrl = buildWhatsAppLink(settings.whatsappNumber, message);
  const awaitingPayment =
    order.paymentMethod === "ONLINE" && order.paymentStatus === "PENDING" && order.status !== "CANCELLED";
  const firstName = order.customer.name.split(" ")[0];

  return (
    <main id="main" className="container-page py-10 sm:py-14">
      {/* Celebrate a freshly placed order (skipped for cancelled orders) */}
      {order.status !== "CANCELLED" && <Confetti />}
      <div className="mx-auto max-w-2xl">
        <div className="animate-fade-up text-center">
          <span className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-grill-500 text-chai-950 shadow-[0_0_60px_-10px_rgb(245_184_0/0.9)] ring-8 ring-grill-100">
            <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-grill-400 opacity-30" />
            <CheckIcon className="h-10 w-10" strokeWidth={2.4} />
          </span>
          <p className="eyebrow mt-6">Order placed</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-chai-950">Shukriya, {firstName}!</h1>
          <p className="mt-3 text-chai-600">Your order went straight to our kitchen — no waiting for a reply.</p>
          <div className="glass mt-6 inline-flex flex-col items-center rounded-3xl border-2 border-dashed border-grill-400 px-8 py-4">
            <span className="text-xs font-semibold tracking-wider text-chai-500 uppercase">Order number</span>
            <span className="font-display text-3xl font-semibold text-grill-700">{order.orderNumber}</span>
          </div>
        </div>

        {awaitingPayment && (
          <div role="alert" className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <AlertIcon className="h-5 w-5 shrink-0" />
            <p className="flex-1 text-sm font-medium">Your online payment is still pending.</p>
            <Link href={`/orders/${order.id}/pay`} className="btn btn-dark btn-sm">Complete payment</Link>
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href={trackingPath} className="btn btn-primary btn-lg">
            Track your order live <ArrowRightIcon className="h-5 w-5" />
          </Link>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg">
            <ChatIcon className="h-5 w-5" /> Confirm on WhatsApp
          </a>
        </div>
        <p className="mt-3 text-center text-xs text-chai-500">
          WhatsApp opens with your order number, items and total already typed — just press send.
        </p>

        <section className="card mt-8 p-6" aria-labelledby="details-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="details-title" className="text-lg font-bold">Order details</h2>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.status} />
              <PaymentBadge method={order.paymentMethod} status={order.paymentStatus} />
            </div>
          </div>
          <p className="mt-1 text-sm text-chai-500">Placed {formatDateTime(order.createdAt)}</p>

          <ul className="mt-5 divide-y divide-chai-100 border-y border-chai-100">
            {order.items.map((item) => (
              <li key={`${item.menuItemId}-${item.variantName}-${item.name}`} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  <span className="font-bold">{item.quantity} ×</span> {itemLabel(item.name, item.variantName)}
                </span>
                <span className="font-semibold">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-chai-600">Subtotal</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-chai-600">Delivery</dt>
              <dd>{order.deliveryCharge === 0 ? "Free" : formatPrice(order.deliveryCharge)}</dd>
            </div>
            <div className="flex justify-between border-t border-chai-100 pt-2 text-base font-extrabold">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex gap-3 rounded-2xl bg-cream-100 p-4 text-sm">
            <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-grill-700" />
            <div>
              <p className="font-bold">{order.customer.name} · {order.customer.phone}</p>
              <p className="text-chai-700">{order.customer.address}, {order.customer.streetAddress}</p>
              {order.customer.notes && <p className="mt-1 text-chai-500">Note: {order.customer.notes}</p>}
            </div>
          </div>
          {order.paymentMethod === "COD" && order.status !== "CANCELLED" && (
            <p className="mt-4 text-sm text-chai-600">
              Please keep <strong>{formatPrice(order.total)}</strong> ready in cash for the rider.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
