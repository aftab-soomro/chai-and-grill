"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FoodImage from "@/components/FoodImage";
import OrderSummary from "@/components/OrderSummary";
import { ListSkeleton } from "@/components/Skeletons";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";
import { formatPrice, itemLabel } from "@/lib/utils";
import { AlertIcon, ArrowRightIcon, BagIcon, LockIcon, MinusIcon, PlusIcon, Spinner, TrashIcon } from "@/components/icons";

export default function CartView() {
  const { cart, loading, pending, updateQuantity, removeItem, clearCart } = useCart();
  const [confirmClear, setConfirmClear] = useState(false);

  if (loading) return <ListSkeleton rows={3} />;

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon={BagIcon}
        title="Your cart is empty"
        text="Kadak chai, coal-fired tikka or a family karahi? Add something tasty and it will be saved here — on every device."
      >
        <Link href="/menu" className="btn btn-primary">Browse the menu</Link>
        <Link href="/menu?category=deals" className="btn btn-outline">See deals</Link>
      </EmptyState>
    );
  }

  const canCheckout = cart.isOpen && !cart.hasProblems;
  const clearing = Boolean(pending.__all__);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <section aria-labelledby="cart-items-title">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="cart-items-title" className="text-lg font-bold text-chai-900">
            {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
          </h2>
          <button type="button" onClick={() => setConfirmClear(true)} className="btn btn-ghost btn-sm text-red-700">
            <TrashIcon className="h-4 w-4" /> Clear cart
          </button>
        </div>

        <ul className="card divide-y divide-chai-100">
          {cart.items.map((line) => {
            const busy = Boolean(pending[line.key]);
            return (
              <li key={line.key} className="flex gap-4 p-4 sm:p-5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-200 sm:h-24 sm:w-24">
                  <FoodImage src={line.image} alt={line.name} sizes="96px" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-chai-900">{line.name}</h3>
                      {line.variantName && (
                        <span className="mt-1 inline-block rounded-full bg-grill-100 px-2.5 py-0.5 text-xs font-bold text-chai-900">
                          Size: {line.variantName}
                        </span>
                      )}
                      <p className="text-sm text-chai-600">{formatPrice(line.price)} each</p>
                    </div>
                    <p className="shrink-0 font-extrabold text-chai-900">{formatPrice(line.lineTotal)}</p>
                  </div>

                  {line.problem && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                      <AlertIcon className="h-4 w-4 shrink-0" /> {line.problem}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 rounded-full bg-cream-100 p-1 ring-1 ring-chai-100">
                      <button
                        type="button"
                        disabled={busy || line.quantity <= 1}
                        onClick={() => updateQuantity(line.menuItemId, line.variantName, line.quantity - 1)}
                        className="grid h-8 w-8 place-items-center rounded-full text-chai-800 hover:bg-white disabled:opacity-40"
                      >
                        <MinusIcon className="h-4 w-4" />
                        <span className="sr-only">Decrease quantity of {itemLabel(line.name, line.variantName)}</span>
                      </button>
                      <span className="min-w-8 text-center text-sm font-bold" aria-live="polite">
                        {busy ? <Spinner className="mx-auto h-4 w-4" /> : line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={busy || line.quantity >= MAX_QTY_PER_ITEM}
                        onClick={() => updateQuantity(line.menuItemId, line.variantName, line.quantity + 1)}
                        className="grid h-8 w-8 place-items-center rounded-full text-chai-800 hover:bg-white disabled:opacity-40"
                      >
                        <PlusIcon className="h-4 w-4" />
                        <span className="sr-only">Increase quantity of {itemLabel(line.name, line.variantName)}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => removeItem(line.menuItemId, line.variantName, itemLabel(line.name, line.variantName))}
                      className="btn btn-ghost btn-sm text-red-700"
                    >
                      <TrashIcon className="h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <Link href="/menu" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-grill-700 hover:underline">
          + Add more items
        </Link>
      </section>

      <aside className="lg:sticky lg:top-24">
        <OrderSummary
          subtotal={cart.subtotal}
          deliveryCharge={cart.deliveryCharge}
          total={cart.total}
          freeDeliveryAbove={cart.freeDeliveryAbove}
        >
          {!cart.isOpen && (
            <p className="mt-5 rounded-2xl bg-red-50 p-3.5 text-sm font-medium text-red-800">
              The restaurant is closed right now, so checkout is paused.
            </p>
          )}
          {cart.isOpen && cart.hasProblems && (
            <p className="mt-5 rounded-2xl bg-red-50 p-3.5 text-sm font-medium text-red-800">
              Some items need your attention before you can check out.
            </p>
          )}
          {canCheckout ? (
            <Link href="/checkout" className="btn btn-primary btn-lg mt-5 w-full">
              Go to checkout <ArrowRightIcon className="h-5 w-5" />
            </Link>
          ) : (
            <button type="button" disabled className="btn btn-primary btn-lg mt-5 w-full">
              Go to checkout
            </button>
          )}
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-chai-500">
            <LockIcon className="h-3.5 w-3.5" /> Prices are confirmed by our server at checkout
          </p>
        </OrderSummary>
      </aside>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        message="All items will be removed from your cart on every device."
        confirmLabel="Clear cart"
        cancelLabel="Keep items"
        busy={clearing}
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          await clearCart();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
