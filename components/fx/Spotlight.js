"use client";

import { useRef } from "react";

// A soft golden glow that follows the mouse across a dark section.
export default function Spotlight({ className = "", children }) {
  const ref = useRef(null);

  function onPointerMove(event) {
    const element = ref.current;
    if (!element || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <section ref={ref} onPointerMove={onPointerMove} className={`group/spot relative ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background:
            "radial-gradient(600px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(245 184 0 / 0.16), transparent 60%)",
        }}
      />
      {children}
    </section>
  );
}
