"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertIcon, CheckCircleIcon, InfoIcon, XIcon } from "@/components/icons";

const ToastContext = createContext(null);

const STYLES = {
  success: { icon: CheckCircleIcon, className: "border-emerald-200 bg-white text-chai-900", iconClass: "text-emerald-600" },
  error: { icon: AlertIcon, className: "border-red-200 bg-white text-chai-900", iconClass: "text-red-600" },
  info: { icon: InfoIcon, className: "border-chai-200 bg-white text-chai-900", iconClass: "text-grill-600" },
};

// Simple toast notifications: toast.success("Saved"), toast.error("Oops"), toast.info("FYI").
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (type, message, options = {}) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((list) => [...list.slice(-2), { id, type, message, action: options.action }]);
      setTimeout(() => dismiss(id), options.duration ?? (type === "error" ? 5000 : 3500));
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (message, options) => show("success", message, options),
      error: (message, options) => show("error", message, options),
      info: (message, options) => show("info", message, options),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-4 sm:top-20 sm:right-6 sm:left-auto sm:items-end"
      >
        {toasts.map((item) => {
          const style = STYLES[item.type];
          const Icon = style.icon;
          return (
            <div
              key={item.id}
              role={item.type === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-2xl border p-4 shadow-lift ${style.className}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconClass}`} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium">{item.message}</p>
                {item.action && (
                  <Link
                    href={item.action.href}
                    onClick={() => dismiss(item.id)}
                    className="mt-1 inline-block font-semibold text-grill-700 underline-offset-4 hover:underline"
                  >
                    {item.action.label}
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="-m-1 rounded-full p-1 text-chai-400 hover:bg-chai-50 hover:text-chai-700"
              >
                <XIcon className="h-4 w-4" />
                <span className="sr-only">Dismiss notification</span>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}
