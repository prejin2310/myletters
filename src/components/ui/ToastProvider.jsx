"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);
const icons = { success: "✓", error: "!", warning: "!", info: "i" };
const toneClasses = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-rose-200 bg-rose-50 text-rose-900",
  warning: "border-amber-200 bg-amber-50 text-amber-950",
  info: "border-blush bg-blush-soft text-primary-deep"
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const push = useCallback((type, message, title) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current.slice(-2), { id, type, message, title }]);
    globalThis.setTimeout(() => dismiss(id), 4500);
  }, [dismiss]);
  const toast = useMemo(() => ({
    success: (message, title = "Done") => push("success", message, title),
    error: (message, title = "Something went wrong") => push("error", message, title),
    warning: (message, title = "Check your details") => push("warning", message, title),
    info: (message, title = "Heads up") => push("info", message, title)
  }), [push]);

  return <ToastContext.Provider value={toast}>
    {children}
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4 sm:left-auto sm:right-5 sm:inset-x-auto sm:w-[min(24rem,calc(100vw-2rem))]" role="region" aria-label="Notifications" aria-live="polite">
      <div className="flex w-full flex-col gap-2">
        {toasts.map(({ id, type, message, title }) => <div key={id} className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-[0_14px_40px_rgba(108,28,55,.14)] ${toneClasses[type]}`}>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/70 text-xs font-bold" aria-hidden="true">{icons[type]}</span>
          <div className="min-w-0 flex-1"><p className="font-bold">{title}</p><p className="mt-0.5 leading-5 opacity-80">{message}</p></div>
          <button type="button" onClick={() => dismiss(id)} className="rounded-full px-1 text-lg leading-none opacity-60 hover:opacity-100" aria-label="Dismiss notification">×</button>
        </div>)}
      </div>
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
