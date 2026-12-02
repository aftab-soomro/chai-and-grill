"use client";

import { useEffect } from "react";

// One listener for the whole site: every .btn gets a soft ripple where it was pressed.
export default function Ripple() {
  useEffect(() => {
    function onPointerDown(event) {
      const button = event.target.closest?.(".btn");
      if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);
  return null;
}
