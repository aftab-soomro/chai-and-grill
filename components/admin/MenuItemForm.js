"use client";

import { useState } from "react";
import FoodImage from "@/components/FoodImage";
import { api } from "@/lib/fetcher";
import { AlertIcon, Spinner } from "@/components/icons";

function toFormState(item, categories) {
  return {
    name: item?.name ?? "",
    category: item?.category?.id ?? categories[0]?.id ?? "",
    price: item ? String(item.price) : "",
    description: item?.description ?? "",
    image: item?.image ?? "",
    stock: item && item.stock !== null ? String(item.stock) : "",
    isAvailable: item?.isAvailable ?? true,
    isPopular: item?.isPopular ?? false,
    isDeal: item?.isDeal ?? false,
    dealIncludes: (item?.dealIncludes ?? []).join("\n"),
    variants: (item?.variants ?? []).map((variant) => ({ name: variant.name, price: String(variant.price) })),
  };
}

const PIZZA_SIZES = ["Small", "Regular", "Large", "Regular Kabab Stuffed", "Large Kabab Stuffed"];

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Name is too short.";
  if (!form.category) errors.category = "Choose a category.";
  if (form.variants.length > 0) {
    const names = form.variants.map((variant) => variant.name.trim().toLowerCase());
    if (names.some((name) => !name)) errors.variants = "Every size needs a name.";
    else if (new Set(names).size !== names.length) errors.variants = "Each size must have a different name.";
    else if (form.variants.some((variant) => !/^\d+$/.test(variant.price) || Number(variant.price) < 1)) {
      errors.variants = "Every size needs a price of at least Rs 1.";
    }
  } else if (!/^\d+$/.test(form.price) || Number(form.price) < 1) {
    errors.price = "Enter a whole number of rupees (at least 1).";
  }
  if (form.stock !== "" && !/^\d+$/.test(form.stock)) errors.stock = "Stock must be a whole number, or empty for unlimited.";
  if (form.image && !/^https:\/\/\S+$/.test(form.image.trim())) errors.image = "Image URL must start with https://";
  if (form.description.length > 300) errors.description = "Keep the description under 300 characters.";
  return errors;
}

// Create / edit form for a menu item (shown inside a modal).
export default function MenuItemForm({ item, categories, onSaved, onCancel }) {
  const [form, setForm] = useState(() => toFormState(item, categories));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(item);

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

    const variants = form.variants.map((variant) => ({ name: variant.name.trim(), price: Number(variant.price) }));
    const payload = {
      name: form.name.trim(),
      category: form.category,
      // With sizes, the item's price is the cheapest size (the server does the same).
      price: variants.length > 0 ? Math.min(...variants.map((variant) => variant.price)) : Number(form.price),
      variants,
      description: form.description.trim(),
      image: form.image.trim(),
      stock: form.stock === "" ? null : Number(form.stock),
      isAvailable: form.isAvailable,
      isPopular: form.isPopular,
      isDeal: form.isDeal,
      dealIncludes: form.isDeal
        ? form.dealIncludes.split("\n").map((line) => line.trim()).filter(Boolean)
        : [],
    };

    setSaving(true);
    try {
      const data = isEdit
        ? await api(`/api/admin/menu/${item.id}`, { method: "PATCH", body: payload })
        : await api("/api/admin/menu", { method: "POST", body: payload });
      onSaved(data.item, isEdit);
    } catch (error) {
      setFormError(error.message);
      setSaving(false);
    }
  }

  function updateVariant(index, field, value) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => (i === index ? { ...variant, [field]: value } : variant)),
    }));
    setErrors((current) => ({ ...current, variants: undefined }));
  }

  function addVariant(name = "") {
    setForm((current) => ({ ...current, variants: [...current.variants, { name, price: "" }] }));
  }

  function removeVariant(index) {
    setForm((current) => ({ ...current, variants: current.variants.filter((_, i) => i !== index) }));
  }

  const hasSizes = form.variants.length > 0;
  const inputClass = (name) => `input ${errors[name] ? "input-error" : ""}`;
  const error = (name) => errors[name] && <p className="field-error">{errors[name]}</p>;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" /> {formError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="item-name" className="label">Name</label>
          <input id="item-name" className={inputClass("name")} value={form.name} onChange={(e) => update("name", e.target.value)} maxLength={80} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="item-category" className="label">Category</label>
          <select id="item-category" className={inputClass("category")} value={form.category} onChange={(e) => update("category", e.target.value)}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {error("category")}
        </div>
        <div>
          <label htmlFor="item-price" className="label">Price (Rs)</label>
          {hasSizes ? (
            <p className="rounded-xl bg-cream-100 px-4 py-2.5 text-sm text-chai-600">Set by sizes below (lowest size price)</p>
          ) : (
            <input id="item-price" className={inputClass("price")} value={form.price} onChange={(e) => update("price", e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="e.g. 650" />
          )}
          {error("price")}
        </div>
        <fieldset className="rounded-2xl border border-chai-100 p-4 sm:col-span-2">
          <legend className="px-1 text-sm font-semibold text-chai-800">
            Sizes <span className="font-normal text-chai-500">(optional — e.g. pizza sizes, each with its own price)</span>
          </legend>
          {form.variants.length > 0 && (
            <ul className="space-y-2">
              {form.variants.map((variant, index) => (
                <li key={index} className="flex gap-2">
                  <label htmlFor={`variant-name-${index}`} className="sr-only">Size name</label>
                  <input
                    id={`variant-name-${index}`}
                    className="input flex-1"
                    value={variant.name}
                    onChange={(e) => updateVariant(index, "name", e.target.value)}
                    placeholder="e.g. Large"
                    maxLength={40}
                  />
                  <label htmlFor={`variant-price-${index}`} className="sr-only">Price for {variant.name || "this size"}</label>
                  <input
                    id={`variant-price-${index}`}
                    className="input w-28"
                    value={variant.price}
                    onChange={(e) => updateVariant(index, "price", e.target.value.replace(/\D/g, ""))}
                    inputMode="numeric"
                    placeholder="Rs"
                  />
                  <button type="button" onClick={() => removeVariant(index)} className="btn btn-ghost btn-sm text-red-700">
                    Remove<span className="sr-only"> size {variant.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.variants && <p className="field-error">{errors.variants}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => addVariant()} className="btn btn-outline btn-sm">+ Add size</button>
            {form.variants.length === 0 && (
              <button
                type="button"
                onClick={() => setForm((current) => ({ ...current, variants: PIZZA_SIZES.map((name) => ({ name, price: "" })) }))}
                className="btn btn-ghost btn-sm"
              >
                Use pizza sizes
              </button>
            )}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <label htmlFor="item-description" className="label">Description</label>
          <textarea id="item-description" rows={2} className={inputClass("description")} value={form.description} onChange={(e) => update("description", e.target.value)} maxLength={300} />
          {error("description")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="item-image" className="label">Image URL</label>
          <div className="flex gap-3">
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-200">
              <FoodImage src={/^https:\/\/\S+$/.test(form.image.trim()) ? form.image.trim() : ""} alt="Preview" sizes="80px" />
            </div>
            <div className="flex-1">
              <input id="item-image" className={inputClass("image")} value={form.image} onChange={(e) => update("image", e.target.value)} placeholder="https://images.unsplash.com/…" />
              {error("image")}
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="item-stock" className="label">
            Stock <span className="font-normal text-chai-500">(empty = unlimited)</span>
          </label>
          <input id="item-stock" className={inputClass("stock")} value={form.stock} onChange={(e) => update("stock", e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="∞" />
          {error("stock")}
        </div>
        <fieldset className="space-y-2.5 sm:pt-7">
          <legend className="sr-only">Options</legend>
          {[
            ["isAvailable", "Available to order"],
            ["isPopular", "Show as popular / bestseller"],
            ["isDeal", "This is a deal"],
          ].map(([field, label]) => (
            <label key={field} className="flex items-center gap-2.5 text-sm font-medium text-chai-800">
              <input type="checkbox" checked={form[field]} onChange={(e) => update(field, e.target.checked)} className="h-4 w-4 accent-grill-600" />
              {label}
            </label>
          ))}
        </fieldset>
        {form.isDeal && (
          <div className="sm:col-span-2">
            <label htmlFor="item-includes" className="label">
              Deal includes <span className="font-normal text-chai-500">(one per line)</span>
            </label>
            <textarea id="item-includes" rows={4} className="input" value={form.dealIncludes} onChange={(e) => update("dealIncludes", e.target.value)} placeholder={"2 × Chicken Tikka\n4 × Roghni Naan\n1.5 L Soft Drink"} />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-chai-100 pt-5">
        <button type="button" onClick={onCancel} className="btn btn-outline" disabled={saving}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving && <Spinner />}
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create item"}
        </button>
      </div>
    </form>
  );
}
