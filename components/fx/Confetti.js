"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COLORS = ["#f5b800", "#ffc61a", "#fff3c4", "#0a0a0a", "#ffffff", "#8a6300"];

// A short burst of brand-coloured confetti, drawn on a <canvas> — used when an order is placed.
// Rendered into <body> with a portal so page animations can't affect its position.
export default function Confetti({ pieces = 160, duration = 3200 }) {
  const canvasRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return undefined;
    }
    const context = canvas.getContext("2d");
    const scale = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    context.scale(scale, scale);

    const width = window.innerWidth;
    const particles = Array.from({ length: pieces }, (_, i) => ({
      x: width / 2 + (Math.random() - 0.5) * width * 0.3,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      size: 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: COLORS[i % COLORS.length],
    }));

    const start = performance.now();
    let frame = 0;
    const draw = (now) => {
      const elapsed = now - start;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.globalAlpha = Math.max(0, 1 - elapsed / duration);
      for (const p of particles) {
        p.vy += 0.35; // gravity
        p.vx *= 0.99; // air resistance
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;
        context.save();
        context.translate(p.x, p.y);
        context.rotate(p.rotation);
        context.fillStyle = p.color;
        context.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        context.restore();
      }
      if (elapsed < duration) frame = requestAnimationFrame(draw);
      else setDone(true);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [mounted, pieces, duration]);

  if (!mounted || done) return null;
  return createPortal(
    <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110] h-screen w-screen" />,
    document.body
  );
}
