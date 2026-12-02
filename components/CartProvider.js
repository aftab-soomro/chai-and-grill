"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/fetcher";
import { itemLabel } from "@/lib/utils";
import { useToast } from "@/components/ToastProvider";

const CartContext = createContext(null);

export const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  deliveryCharge: 0,
  total: 0,
  freeDeliveryAbove: 0,
  standardDeliveryCharge: 0,
  isOpen: true,
  hasProblems: false,
};

// Holds the logged-in user's cart (loaded from /api/cart) and the actions that change it.
// The server always sends back the full, freshly priced cart, so the UI never calculates prices itself.
export function CartProvider({ user, children }) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const userId = user?.id || null;

  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(Boolean(userId));
  const [pending, setPending] = useState({}); // { [menuItemId]: true } while a request runs

  const refresh = useCallback(async () => {
    if (!userId) {
      setCart(EMPTY_CART);
      setLoading(false);
      return EMPTY_CART;
    }
    try {
      const data = await api("/api/cart");
      setCart(data);
      return data;
    } catch (error) {
      toast.error(error.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  // Load the cart on first render and whenever the logged-in user changes.
  useEffect(() => {
    refresh();
  }, [refresh]);

  const run = useCallback(
    async (key, request, successMessage, action) => {
      setPending((current) => ({ ...current, [key]: true }));
      try {
        const data = await request();
        setCart(data);
        if (successMessage) toast.success(successMessage, action ? { action } : undefined);
        return true;
      } catch (error) {
        toast.error(error.message);
        return false;
      } finally {
        setPending((current) => {
          const copy = { ...current };
          delete copy[key];
          return copy;
        });
      }
    },
    [toast]
  );

  // Every cart line is identified by item + size, e.g. "<id>:Large" ("<id>:" when there are no sizes).
  const addItem = useCallback(
    async (item, quantity = 1, variantName = "") => {
      if (!userId) {
        toast.info("Please log in or create an account to start your order.");
        router.push(`/login?next=${encodeURIComponent(pathname || "/menu")}`);
        return false;
      }
      return run(
        `${item.id}:${variantName}`,
        () => api("/api/cart", { method: "POST", body: { menuItemId: item.id, variantName, quantity } }),
        `${itemLabel(item.name, variantName)} added to your cart`,
        pathname === "/cart" ? undefined : { label: "View cart", href: "/cart" }
      );
    },
    [userId, run, router, pathname, toast]
  );

  const updateQuantity = useCallback(
    (menuItemId, variantName, quantity) =>
      run(`${menuItemId}:${variantName}`, () =>
        api("/api/cart", { method: "PATCH", body: { menuItemId, variantName, quantity } })
      ),
    [run]
  );

  const removeItem = useCallback(
    (menuItemId, variantName, label) =>
      run(
        `${menuItemId}:${variantName}`,
        () =>
          api(
            `/api/cart?menuItemId=${encodeURIComponent(menuItemId)}&variantName=${encodeURIComponent(variantName)}`,
            { method: "DELETE" }
          ),
        label ? `${label} removed from your cart` : undefined
      ),
    [run]
  );

  const clearCart = useCallback(
    () => run("__all__", () => api("/api/cart", { method: "DELETE" }), "Your cart is now empty"),
    [run]
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      isLoggedIn: Boolean(userId),
      pending,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [cart, loading, userId, pending, refresh, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
