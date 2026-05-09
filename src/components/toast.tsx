"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type ToastType = "success" | "error" | "info" | "warning";

type Toast = {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
};

type ToastContextType = {
  toasts: Toast[];
  addToast: (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);
const noop = () => undefined;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toasts: [] as Toast[],
      addToast: noop as (type: ToastType, message: string, duration?: number) => void,
      removeToast: noop as (id: string) => void,
      success: noop as (message: string) => void,
      error: noop as (message: string) => void,
      info: noop as (message: string) => void,
      warning: noop as (message: string) => void,
    };
  }

  return {
    ...ctx,
    success: (message: string, duration?: number) => ctx.addToast("success", message, duration),
    error: (message: string, duration?: number) => ctx.addToast("error", message, duration),
    info: (message: string, duration?: number) => ctx.addToast("info", message, duration),
    warning: (message: string, duration?: number) => ctx.addToast("warning", message, duration),
  };
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, message: string, duration = 4000) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, type, message, duration }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: string) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed bottom-24 right-4 z-[70] flex max-w-sm flex-col gap-2 md:bottom-4"
      role="region"
      aria-label="Notifiche"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

const typeStyles: Record<ToastType, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-red-200 bg-red-50 text-red-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
};

const typeIcons: Record<ToastType, string> = {
  success: "✓",
  error: "✕",
  info: "ℹ",
  warning: "⚠",
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, toast.duration || 4000);
    return () => window.clearTimeout(timer);
  }, [toast.duration, onDismiss]);

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${typeStyles[toast.type]}`}
      role="status"
    >
      <span className="pt-0.5 text-lg font-bold" aria-hidden="true">
        {typeIcons[toast.type]}
      </span>
      <p className="flex-1 text-sm font-medium leading-6">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-full p-1 text-xs opacity-60 transition hover:opacity-100"
        aria-label="Chiudi notifica"
      >
        ✕
      </button>
    </div>
  );
}
