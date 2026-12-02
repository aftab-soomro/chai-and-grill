"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Switch from "@/components/admin/Switch";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { WHATSAPP_REGEX } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { AlertIcon, Spinner, StoreIcon } from "@/components/icons";

function toForm(settings) {
  return {
    restaurantName: settings.restaurantName,
    phone: settings.phone,
    whatsappNumber: settings.whatsappNumber,
    deliveryCharge: String(settings.deliveryCharge),
    freeDeliveryAbove: String(settings.freeDeliveryAbove),
    openingHours: settings.openingHours,
    isOpen: settings.isOpen,
  };
}

function validate(form) {
  const errors = {};
  if (form.restaurantName.trim().length < 2) errors.restaurantName = "Restaurant name is too short.";
  if (!/^0\d{9,10}$/.test(form.phone)) errors.phone = "Phone must be 10–11 digits and start with 0.";
  if (!WHATSAPP_REGEX.test(form.whatsappNumber)) errors.whatsappNumber = "Use the format 923001234567 (92, then 10 digits, no +).";
  if (!/^\d+$/.test(form.deliveryCharge)) errors.deliveryCharge = "Enter a whole number of rupees.";
  if (!/^\d+$/.test(form.freeDeliveryAbove)) errors.freeDeliveryAbove = "Enter a whole number of rupees.";
  if (form.openingHours.trim().length < 3) errors.openingHours = "Please describe your opening hours.";
  return errors;
}

export default function SettingsForm({ initialSettings }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(() => toForm(initialSettings));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const data = await api("/api/admin/settings", {
        method: "PATCH",
        body: {
          restaurantName: form.restaurantName.trim(),
          phone: form.phone,
          whatsappNumber: form.whatsappNumber,
          deliveryCharge: Number(form.deliveryCharge),
          freeDeliveryAbove: Number(form.freeDeliveryAbove),
          openingHours: form.openingHours.trim(),
          isOpen: form.isOpen,
        },
      });
      setForm(toForm(data.settings));
      toast.success("Settings saved — the site is updated.");
      router.refresh(); // update the header's open/closed badge
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const input = (name, props = {}) => (
    <>
      <input
        id={name}
        value={form[name]}
        onChange={(event) => update(name, props.digits ? event.target.value.replace(/\D/g, "").slice(0, props.digits) : event.target.value)}
        aria-invalid={errors[name] ? "true" : undefined}
        className={`input ${errors[name] ? "input-error" : ""}`}
        inputMode={props.digits ? "numeric" : undefined}
        placeholder={props.placeholder}
      />
      {errors[name] && <p className="field-error">{errors[name]}</p>}
    </>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-chai-950">Settings</h1>
        <p className="mt-1 text-sm text-chai-600">Delivery charges, opening status and contact details used across the site.</p>
      </div>

      {formError && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" /> {formError}
        </div>
      )}

      <section className={`card flex flex-wrap items-center gap-4 p-6 ${form.isOpen ? "ring-2 ring-emerald-200" : "ring-2 ring-red-200"}`}>
        <span className={`grid h-12 w-12 place-items-center rounded-2xl ${form.isOpen ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
          <StoreIcon className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-chai-900">{form.isOpen ? "Open — accepting orders" : "Closed — checkout is blocked"}</h2>
          <p className="text-sm text-chai-600">Customers can still browse the menu while you&apos;re closed.</p>
        </div>
        <Switch checked={form.isOpen} onChange={(value) => update("isOpen", value)} label="Restaurant is open for orders" />
      </section>

      <section className="card grid gap-5 p-6 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">Delivery</h2>
        <div>
          <label htmlFor="deliveryCharge" className="label">Delivery charge (Rs)</label>
          {input("deliveryCharge", { digits: 5 })}
        </div>
        <div>
          <label htmlFor="freeDeliveryAbove" className="label">Free delivery on orders of (Rs)</label>
          {input("freeDeliveryAbove", { digits: 6 })}
        </div>
        <p className="text-xs text-chai-500 sm:col-span-2">
          Customers pay {formatPrice(Number(form.deliveryCharge) || 0)} delivery, or nothing when their subtotal is{" "}
          {formatPrice(Number(form.freeDeliveryAbove) || 0)} or more.
        </p>
      </section>

      <section className="card grid gap-5 p-6 sm:grid-cols-2">
        <h2 className="text-lg font-bold sm:col-span-2">Restaurant details</h2>
        <div className="sm:col-span-2">
          <label htmlFor="restaurantName" className="label">Restaurant name</label>
          {input("restaurantName")}
        </div>
        <div>
          <label htmlFor="phone" className="label">Phone</label>
          {input("phone", { digits: 11, placeholder: "03001112233" })}
        </div>
        <div>
          <label htmlFor="whatsappNumber" className="label">WhatsApp number</label>
          {input("whatsappNumber", { digits: 12, placeholder: "923001112233" })}
          <p className="mt-1.5 text-xs text-chai-500">Country code + number, no “+”. Order confirmations open a chat with this number.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="openingHours" className="label">Opening hours</label>
          {input("openingHours", { placeholder: "Every day, 7:00 AM – 2:00 AM" })}
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          {saving && <Spinner />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
