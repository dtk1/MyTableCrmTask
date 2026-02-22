"use client";

import * as React from "react";

export interface ToastProps {
  title?: string;
  description?: string;
  variant?: "default" | "success" | "destructive";
}

interface ToastContextValue {
  toast: (props: ToastProps) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = React.useState<ToastProps | null>(null);

  const toast = React.useCallback((props: ToastProps) => {
    setMessage(props);
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {message && (
        <div
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
          role="alert"
        >
          {message.title && (
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">
              {message.title}
            </p>
          )}
          {message.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {message.description}
            </p>
          )}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
