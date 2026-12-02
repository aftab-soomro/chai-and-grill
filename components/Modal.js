"use client";

import { useEffect, useRef } from "react";
import { XIcon } from "@/components/icons";

// Simple accessible modal: Esc closes it, focus moves inside, the page behind is dimmed.
export default function Modal({ open, title, onClose, children, wide = false }) {
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const firstField = panel.current?.querySelector("input, select, textarea, button");
    firstField?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-chai-950/55 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
        className={`max-h-[92vh] w-full animate-fade-up overflow-y-auto glass-strong rounded-t-3xl sm:rounded-3xl ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/60 bg-white/60 px-6 py-4 backdrop-blur-xl">
          <h2 id="modal-title" className="text-lg font-bold text-chai-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-chai-500 hover:bg-chai-50">
            <XIcon className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
