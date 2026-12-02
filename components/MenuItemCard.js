"use client";

import FoodImage from "@/components/FoodImage";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/utils";
import { CheckIcon, FlameIcon, MinusIcon, PlusIcon, Spinner, TrashIcon } from "@/components/icons";

export default function MenuItemCard({ item, priority = false }) {
  const { cart, pending, addItem, updateQuantity, removeItem } = useCart();
  const inCart = cart.items.find((line) => line.menuItemId === item.id);
  const soldOut = item.stock === 0;
  const orderable = item.isAvailable && !soldOut;
  const busy = Boolean(pending[item.id]);
  const lowStock = orderable && item.stock !== null && item.stock <= 5;

  let controls;
  if (!orderable) {
    controls = (
      <button type="button" disabled className="btn btn-outline btn-sm">
        {soldOut ? "Sold out" : "Unavailable"}
      </button>
    );
  } else if (inCart) {
    controls = (
      <div className="flex items-center gap-1 rounded-full bg-chai-900 p-1 text-cream-50" aria-live="polite">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            inCart.quantity === 1 ? removeItem(item.id, item.name) : updateQuantity(item.id, inCart.quantity - 1)
          }
          className="grid h-8 w-8 place-items-center rounded-full hover:bg-chai-700 disabled:opacity-50"
        >
          {inCart.quantity === 1 ? <TrashIcon className="h-4 w-4" /> : <MinusIcon className="h-4 w-4" />}
          <span className="sr-only">{inCart.quantity === 1 ? `Remove ${item.name}` : `One less ${item.name}`}</span>
        </button>
        <span className="min-w-6 text-center text-sm font-bold">{busy ? <Spinner className="mx-auto h-4 w-4" /> : inCart.quantity}</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => updateQuantity(item.id, inCart.quantity + 1)}
          className="grid h-8 w-8 place-items-center rounded-full hover:bg-chai-700 disabled:opacity-50"
        >
          <PlusIcon className="h-4 w-4" />
          <span className="sr-only">One more {item.name}</span>
        </button>
      </div>
    );
  } else {
    controls = (
      <button type="button" disabled={busy} onClick={() => addItem(item)} className="btn btn-primary btn-sm">
        {busy ? <Spinner /> : <PlusIcon className="h-4 w-4" />}
        Add<span className="sr-only"> {item.name} to cart</span>
      </button>
    );
  }

  return (
    <article
      className={`group card flex flex-col overflow-hidden transition duration-200 ${
        orderable ? "hover:-translate-y-0.5 hover:shadow-lift" : "opacity-60 grayscale"
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
        <FoodImage
          src={item.image}
          alt={item.name}
          priority={priority}
          sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 92vw"
          className="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.isDeal && (
            <span className="rounded-full bg-grill-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">Deal</span>
          )}
          {item.isPopular && (
            <span className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-chai-900 shadow-sm">
              <FlameIcon className="h-3.5 w-3.5 text-grill-600" />
              Bestseller
            </span>
          )}
        </div>
        {!orderable && (
          <span className="absolute inset-x-0 bottom-0 bg-chai-950/85 py-1.5 text-center text-xs font-bold tracking-wider text-cream-50 uppercase">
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
                <CheckIcon className="mt-px h-3.5 w-3.5 shrink-0 text-grill-600" />
                {entry}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="text-lg font-extrabold text-chai-900">{formatPrice(item.price)}</p>
          {controls}
        </div>
      </div>
    </article>
  );
}
