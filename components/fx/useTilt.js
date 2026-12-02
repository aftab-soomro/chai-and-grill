"use client";

import { useCallback, useRef } from "react";

// 3D tilt that follows the mouse, plus a moving light spot ("glare").
// Only runs for real mouse pointers and when the user hasn't asked for reduced motion.
// Usage: const tilt = useTilt(); <div {...tilt} className="tilt">…<span className="tilt-glare" /></div>
export default function useTilt({ max = 8, lift = -6 } = {}) {
  const frame = useRef(0);

  const onPointerMove = useCallback(
    (event) => {
      if (event.pointerType !== "mouse") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const element = event.currentTarget;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width; // 0 → 1
      const y = (event.clientY - rect.top) / rect.height;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        element.classList.add("is-tilting");
        element.style.setProperty("--ry", `${(x - 0.5) * max * 2}deg`);
        element.style.setProperty("--rx", `${(0.5 - y) * max * 2}deg`);
        element.style.setProperty("--mx", `${x * 100}%`);
        element.style.setProperty("--my", `${y * 100}%`);
        element.style.setProperty("--lift", `${lift}px`);
      });
    },
    [max, lift]
  );

  const onPointerLeave = useCallback((event) => {
    const element = event.currentTarget;
    cancelAnimationFrame(frame.current);
    element.classList.remove("is-tilting");
    element.style.setProperty("--rx", "0deg");
    element.style.setProperty("--ry", "0deg");
    element.style.setProperty("--lift", "0px");
  }, []);

  return { onPointerMove, onPointerLeave };
}
