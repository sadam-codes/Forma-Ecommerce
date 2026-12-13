import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { CircleCheck, CircleAlert, X } from "lucide-react";
import { ToastContext } from "./ToastContext";
import type { ToastType } from "./ToastContext";

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{
    type: ToastType;
    title: string;
    message?: string;
  } | null>(null);
  const notify = useCallback(
    (type: ToastType, title: string, message?: string) => {
      setToast({ type, title, message });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        className="pointer-events-none fixed top-4 right-4 z-50 w-[calc(100%_-_2rem)] max-w-[400px] md:top-6 md:right-6"
        aria-label="Notifications"
      >
        {toast && (
          <div
            data-type={toast.type}
            className="toast-notification group/toast"
            role={toast.type === "error" ? "alert" : "status"}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#edf2e8] text-[#58734c] group-data-[type=error]/toast:bg-[#fbefe8] group-data-[type=error]/toast:text-[#a85e47]">
              {toast.type === "success" ? (
                <CircleCheck size={21} />
              ) : (
                <CircleAlert size={21} />
              )}
            </span>
            <div className="min-w-0 flex-1 pt-px wrap-anywhere [&>strong]:text-[13px] [&>strong]:font-semibold [&>strong]:text-ink [&>p]:mt-1 [&>p]:text-xs [&>p]:leading-relaxed [&>p]:text-[#7d8475] group-data-[type=error]/toast:[&>strong]:text-[#884b39]">
              <strong>{toast.title}</strong>
              {toast.message && <p>{toast.message}</p>}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
