"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/utils";
import { BagIcon, ChevronRightIcon } from "@/components/icons";

const HIDDEN_ON = ["/cart", "/checkout", "/login", "/signup"];

// Sticky "View cart" bar for phones, shown whenever the cart has items.
export default function MobileCartBar() {
  const pathname = usePathname();
  const { cart } = useCart();

  const hidden =
    cart.itemCount === 0 ||
    HIDDEN_ON.includes(pathname) ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/orders/");
  if (hidden) return null;

  return (
    <>
      {/* Spacer so the fixed bar never covers the footer */}
      <div className="h-24 md:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 p-3 md:hidden">
        <Link
          href="/cart"
          className="flex items-center justify-between gap-3 rounded-2xl bg-grill-600 px-4 py-3.5 text-white shadow-lift active:bg-grill-700"
        >
          <span className="flex items-center gap-3">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-white/15">
              <BagIcon className="h-5 w-5" />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-sm font-bold">View cart</span>
              <span className="block text-xs text-grill-100">
                {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-1 text-base font-bold">
            {formatPrice(cart.subtotal)}
            <ChevronRightIcon className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </>
  );
}
