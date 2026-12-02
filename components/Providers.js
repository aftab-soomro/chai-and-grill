"use client";

import { ToastProvider } from "@/components/ToastProvider";
import { CartProvider } from "@/components/CartProvider";

// Client-side context providers wrapped around every page (see app/layout.js).
export default function Providers({ user, children }) {
  return (
    <ToastProvider>
      <CartProvider user={user}>{children}</CartProvider>
    </ToastProvider>
  );
}
