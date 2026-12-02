"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import EmptyState from "@/components/EmptyState";
import OrderSummary from "@/components/OrderSummary";
import { ListSkeleton } from "@/components/Skeletons";
import { api } from "@/lib/fetcher";
import { PHONE_REGEX } from "@/lib/constants";
import { formatPrice, itemLabel } from "@/lib/utils";
import { AlertIcon, BagIcon, CardIcon, CashIcon, LockIcon, MapPinIcon, Spinner } from "@/components/icons";

const PAYMENT_OPTIONS = [
  {
    value: "COD",
    title: "Cash on Delivery",
    text: "Pay the rider in cash when your food arrives.",
    icon: CashIcon,
  },
  {
    value: "ONLINE",
    title: "Pay online",
    text: "Card or wallet on the next screen.",
    note: "Demo payment — no real money",
    icon: CardIcon,
  },
];

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Please enter the receiver's name.";
  if (!PHONE_REGEX.test(form.phone)) errors.phone = "Use the format 03XXXXXXXXX (11 digits).";
  if (form.altPhone && !PHONE_REGEX.test(form.altPhone)) errors.altPhone = "Use the format 03XXXXXXXXX, or leave it empty.";
  if (form.address.trim().length < 5) errors.address = "Please enter your house/flat number and area.";
  if (form.streetAddress.trim().length < 3) errors.streetAddress = "Please enter your street or a nearby landmark.";
  if (form.notes.length > 300) errors.notes = "Notes must be under 300 characters.";
  return errors;
}

export default function CheckoutForm({ defaults, isOpen, openingHours, rememberedAddress }) {
  const router = useRouter();
  const toast = useToast();
  const { cart, loading, refresh } = useCart();
  const [form, setForm] = useState(defaults);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);

  if (placed) {
    return (
      <div className="card flex flex-col items-center gap-3 p-12 text-center" role="status">
        <Spinner className="h-8 w-8 text-grill-700" />
        <p className="font-semibold">Order placed! Taking you to the next step…</p>
      </div>
    );
  }
  if (loading) return <ListSkeleton rows={3} />;
  if (cart.items.length === 0) {
    return (
      <EmptyState icon={BagIcon} title="Your cart is empty" text="Add a few dishes before checking out.">
        <Link href="/menu" className="btn btn-primary">Browse the menu</Link>
      </EmptyState>
    );
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      // Only delivery details and the payment method are sent — never prices or totals.
      const data = await api("/api/orders", { method: "POST", body: { customer: form, paymentMethod } });
      setPlaced(true);
      refresh(); // the server emptied the cart
      router.push(data.redirectTo);
    } catch (error) {
      setFormError(error.message);
      toast.error(error.message);
      if (error.status === 409) refresh(); // stock or availability changed — show it in the summary
      setSubmitting(false);
    }
  }

  const field = (name) => ({
    id: name,
    name,
    value: form[name],
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: `input ${errors[name] ? "input-error" : ""}`,
  });
  const phoneChange = (name) => (event) => update(name, event.target.value.replace(/\D/g, "").slice(0, 11));
  const blocked = !isOpen || cart.hasProblems;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        {formError && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{formError}</p>
          </div>
        )}

        <section className="card p-6" aria-labelledby="delivery-title">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-grill-100 text-grill-700">
              <MapPinIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 id="delivery-title" className="text-lg font-bold">Delivery details</h2>
              {rememberedAddress && <p className="text-xs text-chai-500">We filled in the address from your last order.</p>}
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="label">Full name</label>
              <input {...field("name")} onChange={(e) => update("name", e.target.value)} autoComplete="name" />
              {errors.name && <p id="name-error" className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="label">Mobile number</label>
              <input {...field("phone")} onChange={phoneChange("phone")} type="tel" inputMode="numeric" autoComplete="tel" placeholder="03XXXXXXXXX" />
              {errors.phone && <p id="phone-error" className="field-error">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="altPhone" className="label">
                Alternative number <span className="font-normal text-chai-500">(optional)</span>
              </label>
              <input {...field("altPhone")} onChange={phoneChange("altPhone")} type="tel" inputMode="numeric" placeholder="03XXXXXXXXX" />
              {errors.altPhone && <p id="altPhone-error" className="field-error">{errors.altPhone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="label">Address</label>
              <input
                {...field("address")}
                onChange={(e) => update("address", e.target.value)}
                autoComplete="address-line1"
                placeholder="House / flat no., block and area — e.g. House 45-B, Block C, Johar Town"
                maxLength={200}
              />
              {errors.address && <p id="address-error" className="field-error">{errors.address}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="streetAddress" className="label">Street address</label>
              <input
                {...field("streetAddress")}
                onChange={(e) => update("streetAddress", e.target.value)}
                autoComplete="address-line2"
                placeholder="Street and nearest landmark — e.g. Street 12, near Emporium Mall"
                maxLength={200}
              />
              {errors.streetAddress && <p id="streetAddress-error" className="field-error">{errors.streetAddress}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="label">
                Notes for the kitchen or rider <span className="font-normal text-chai-500">(optional)</span>
              </label>
              <textarea
                {...field("notes")}
                onChange={(e) => update("notes", e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Less spicy, extra raita, call when outside…"
              />
              {errors.notes && <p id="notes-error" className="field-error">{errors.notes}</p>}
            </div>
          </div>
        </section>

        <section className="card p-6">
          <fieldset>
            <legend className="text-lg font-bold">Payment method</legend>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.value;
                return (
                  <label
                    key={option.value}
                    className={`relative flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-grill-500/30 ${
                      selected ? "border-grill-500 bg-grill-50" : "border-chai-100 bg-white hover:border-chai-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={selected}
                      onChange={() => setPaymentMethod(option.value)}
                      className="mt-1 h-4 w-4 shrink-0 accent-grill-600"
                    />
                    <span className="flex-1">
                      <span className="flex items-center gap-2 font-bold text-chai-900">
                        <option.icon className="h-5 w-5 text-grill-700" /> {option.title}
                      </span>
                      <span className="mt-1 block text-sm text-chai-600">{option.text}</span>
                      {option.note && (
                        <span className="mt-2 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                          {option.note}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <OrderSummary
          title="Your order"
          subtotal={cart.subtotal}
          deliveryCharge={cart.deliveryCharge}
          total={cart.total}
          freeDeliveryAbove={cart.freeDeliveryAbove}
        >
          <ul className="mt-5 space-y-2 border-t border-chai-100 pt-4 text-sm">
            {cart.items.map((line) => (
              <li key={line.key} className="flex justify-between gap-3">
                <span className={line.problem ? "text-red-700" : "text-chai-700"}>
                  {line.quantity} × {itemLabel(line.name, line.variantName)}
                  {line.problem && <span className="block text-xs font-semibold">{line.problem}</span>}
                </span>
                <span className="shrink-0 font-semibold">{formatPrice(line.lineTotal)}</span>
              </li>
            ))}
          </ul>

          {!isOpen && (
            <p className="mt-5 rounded-2xl bg-red-50 p-3.5 text-sm font-medium text-red-800">
              Restaurant is closed right now. Ordering opens during: {openingHours}.
            </p>
          )}
          {isOpen && cart.hasProblems && (
            <p className="mt-5 rounded-2xl bg-red-50 p-3.5 text-sm font-medium text-red-800">
              Some items are unavailable. <Link href="/cart" className="underline">Update your cart</Link> to continue.
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg mt-5 w-full" disabled={submitting || blocked}>
            {submitting && <Spinner />}
            {submitting
              ? "Placing your order…"
              : paymentMethod === "ONLINE"
                ? `Continue to payment · ${formatPrice(cart.total)}`
                : `Place order · ${formatPrice(cart.total)}`}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-chai-500">
            <LockIcon className="h-3.5 w-3.5" /> Final prices are calculated by our server
          </p>
        </OrderSummary>
      </aside>
    </form>
  );
}
