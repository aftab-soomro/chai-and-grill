"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";
import OpenBadge from "@/components/OpenBadge";
import { api } from "@/lib/fetcher";
import { BagIcon, GridIcon, LogOutIcon, MenuIcon, ReceiptIcon, UserIcon, XIcon } from "@/components/icons";

export default function HeaderNav({ user, isOpen }) {
  const pathname = usePathname();
  const { cart } = useCart();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Close the mobile menu whenever the page changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const links = [
    { href: "/menu", label: "Menu" },
    ...(user ? [{ href: "/orders", label: "My orders" }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  async function logout() {
    setLoggingOut(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
      window.location.assign("/");
    } catch (error) {
      toast.error(error.message);
      setLoggingOut(false);
    }
  }

  const cartButton = (
    <Link
      href="/cart"
      data-cart-target
      className="relative grid h-11 w-11 place-items-center rounded-full bg-white/80 text-chai-900 shadow-sm ring-1 ring-white transition hover:-translate-y-0.5 hover:bg-grill-500 hover:ring-grill-400"
    >
      <BagIcon className="h-5 w-5" />
      <span className="sr-only">Cart, {cart.itemCount} items</span>
      {cart.itemCount > 0 && (
        <span
          aria-hidden="true"
          key={cart.itemCount}
          className="absolute -top-1 -right-1 grid h-5 min-w-5 animate-bump place-items-center rounded-full bg-chai-950 px-1 text-[11px] font-bold text-grill-400 ring-2 ring-white"
        >
          {cart.itemCount}
        </span>
      )}
    </Link>
  );

  return (
    <>
      {/* Desktop navigation */}
      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive(link.href) ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive(link.href) ? "bg-chai-900 text-cream-50" : "text-chai-700 hover:bg-chai-50 hover:text-chai-900"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="hidden items-center gap-3 md:flex">
        <OpenBadge isOpen={isOpen} />
        {user ? (
          <>
            <span className="flex items-center gap-2 text-sm font-semibold text-chai-800">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-grill-100 text-grill-800">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
            </span>
            <button type="button" onClick={logout} disabled={loggingOut} className="btn btn-ghost btn-sm">
              <LogOutIcon className="h-4 w-4" />
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link href="/signup" className="btn btn-dark btn-sm">Sign up</Link>
          </>
        )}
        {cartButton}
      </div>

      {/* Mobile: cart + menu toggle */}
      <div className="flex items-center gap-2 md:hidden">
        {cartButton}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="grid h-11 w-11 place-items-center rounded-full bg-chai-900 text-cream-50"
        >
          {menuOpen ? <XIcon /> : <MenuIcon />}
          <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="glass-strong absolute inset-x-0 top-16 animate-fade-up rounded-b-3xl md:hidden">
          <nav aria-label="Mobile" className="container-page flex flex-col gap-1 py-4">
            <div className="pb-2">
              <OpenBadge isOpen={isOpen} />
            </div>
            {links.map((link) => {
              const Icon = link.href === "/admin" ? GridIcon : link.href === "/orders" ? ReceiptIcon : BagIcon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-semibold ${
                    isActive(link.href) ? "bg-chai-900 text-cream-50" : "text-chai-800 hover:bg-chai-50"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 border-t border-chai-100 pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-3 px-1">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-chai-800">
                    <UserIcon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{user.name}</span>
                  </span>
                  <button type="button" onClick={logout} disabled={loggingOut} className="btn btn-outline btn-sm">
                    <LogOutIcon className="h-4 w-4" />
                    {loggingOut ? "Logging out…" : "Log out"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" className="btn btn-outline">Log in</Link>
                  <Link href="/signup" className="btn btn-dark">Sign up</Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
