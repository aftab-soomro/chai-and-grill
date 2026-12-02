"use client";

import { useEffect, useState } from "react";

// Frosted-glass header that becomes more solid and gains a shadow once the page is scrolled.
export default function HeaderShell({ children }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-white/60 bg-white/70 shadow-[0_10px_30px_-18px_rgb(10_10_10/0.45)]"
          : "border-transparent bg-white/35"
      }`}
      style={{ backdropFilter: "blur(20px) saturate(180%)", WebkitBackdropFilter: "blur(20px) saturate(180%)" }}
    >
      {children}
    </header>
  );
}
