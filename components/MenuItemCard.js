"use client";

import { useState } from "react";
import FoodImage from "@/components/FoodImage";
import { useCart } from "@/components/CartProvider";
import { formatPrice, itemLabel } from "@/lib/utils";
import { flyToCart } from "@/lib/flyToCart";
import useTilt from "@/components/fx/useTilt";
import { CheckIcon, FlameIcon, MinusIcon, PlusIcon, Spinner, TrashIcon } from "@/components/icons";

export default function MenuItemCard({ item, priority = false }) {
  const { cart, pending, addItem, updateQuantity, removeItem } = useCart();
  const hasSizes = item.variants.length > 0;
  // Items with sizes (e.g. pizza) let the customer pick one; the first size is pre-selected.
  const [size, setSize] = useState(hasSizes ? item.variants[0].name : "");
  const selectedPrice = hasSizes ? item.variants.find((variant) => variant.name === size)?.price : item.price;

  const lineKey = `${item.id}:${size}`;
  const inCart = cart.items.find((line) => line.key === lineKey);
  const soldOut = item.stock === 0;
  const orderable = item.isAvailable && !soldOut;
  const busy = Boolean(pending[lineKey]);
  const lowStock = orderable && item.stock !== null && item.stock <= 5;
  const label = itemLabel(item.name, size);
  const tilt = useTilt({ max: 6 });

  let controls;
  if (!orderable) {
    controls = (
      <button type="button" disabled className="btn btn-outline btn-sm">
        {soldOut ? "Sold out" : "Unavailable"}
      </button>
    );
  } else if (inCart) {
    controls = (
      <div className="flex items-center gap-1 rounded-full bg-chai-950 p-1 text-white" aria-live="polite">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            inCart.quantity === 1 ? removeItem(item.id, size, label) : updateQuantity(item.id, size, inCart.quantity - 1)
          }
          className="grid h-8 w-8 place-items-center rounded-full hover:bg-chai-700 disabled:opacity-50"
        >
          {inCart.quantity === 1 ? <TrashIcon className="h-4 w-4" /> : <MinusIcon className="h-4 w-4" />}
          <span className="sr-only">{inCart.quantity === 1 ? `Remove ${label}` : `One less ${label}`}</span>
        </button>
        <span className="min-w-6 text-center text-sm font-bold">{busy ? <Spinner className="mx-auto h-4 w-4" /> : inCart.quantity}</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => updateQuantity(item.id, size, inCart.quantity + 1)}
          className="grid h-8 w-8 place-items-center rounded-full hover:bg-chai-700 disabled:opacity-50"
        >
          <PlusIcon className="h-4 w-4" />
          <span className="sr-only">One more {label}</span>
        </button>
      </div>
    );
  } else {
    controls = (
      <button
        type="button"
        disabled={busy}
        onClick={async (event) => {
          const button = event.currentTarget;
          // After the server confirms, the dish "flies" into the cart icon.
          if (await addItem(item, 1, size)) flyToCart(button, item.image);
        }}
        className="btn btn-primary btn-sm"
      >
        {busy ? <Spinner /> : <PlusIcon className="h-4 w-4" />}
        Add<span className="sr-only"> {label} to cart</span>
      </button>
    );
  }

  return (
    <article
      {...(orderable ? tilt : {})}
      className={`group card relative flex h-full flex-col overflow-hidden ${
        orderable ? "tilt hover:shadow-lift" : "opacity-60 grayscale"
      }`}
    >
      <span className="tilt-glare" aria-hidden="true" />
      <div className="sheen relative aspect-[4/3] overflow-hidden bg-cream-200">
        <FoodImage
          src={item.image}
          alt={item.name}
          priority={priority}
          sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 92vw"
          className="transition duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.isDeal && (
            <span className="rounded-full bg-grill-500 px-2.5 py-1 text-xs font-bold text-chai-950 shadow-sm">Deal</span>
          )}
          {item.isPopular && (
            <span className="flex items-center gap-1 glass-dark rounded-full px-2.5 py-1 text-xs font-bold text-grill-400">
              <FlameIcon className="h-3.5 w-3.5" />
              Hot Selling
            </span>
          )}
        </div>
        {!orderable && (
          <span className="absolute inset-x-0 bottom-0 bg-chai-950/85 py-1.5 text-center text-xs font-bold tracking-wider text-white uppercase">
            {soldOut ? "Sold out today" : "Currently unavailable"}
          </span>
        )}
        {lowStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            Only {item.stock} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="leading-snug font-bold text-chai-900">{item.name}</h3>
        {item.description && <p className="mt-1 line-clamp-2 text-sm text-chai-600">{item.description}</p>}
        {item.isDeal && item.dealIncludes.length > 0 && (
          <ul className="mt-3 space-y-1 rounded-2xl bg-cream-100 p-3 text-xs text-chai-700" aria-label="Deal includes">
            {item.dealIncludes.map((entry) => (
              <li key={entry} className="flex items-start gap-1.5">
                <CheckIcon className="mt-px h-3.5 w-3.5 shrink-0 text-grill-700" />
                {entry}
              </li>
            ))}
          </ul>
        )}

        {hasSizes && (
          <div className="mt-3">
            <label htmlFor={`size-${item.id}`} className="mb-1 block text-xs font-semibold text-chai-600">
              Size
            </label>
            <select
              id={`size-${item.id}`}
              value={size}
              onChange={(event) => setSize(event.target.value)}
              disabled={!orderable}
              className="input py-2 text-sm"
            >
              {item.variants.map((variant) => (
                <option key={variant.name} value={variant.name}>
                  {variant.name} — {formatPrice(variant.price)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            {hasSizes && <p className="text-xs font-semibold text-chai-500">From {formatPrice(item.price)}</p>}
            <p className="text-lg font-extrabold text-chai-900">{formatPrice(selectedPrice)}</p>
          </div>
          {controls}
        </div>
      </div>
    </article>
  );
}
