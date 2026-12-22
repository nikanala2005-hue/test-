import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const styles = {
  success: { icon: CheckCircle2, ring: 'border-lime/60', iconColor: 'text-lime-dark' },
  error: { icon: XCircle, ring: 'border-red-200', iconColor: 'text-red-500' },
  info: { icon: Info, ring: 'border-line', iconColor: 'text-ink' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (toast) => {
      const id = Math.random().toString(36).slice(2);
      const entry = { id, variant: 'success', ...(typeof toast === 'string' ? { title: toast } : toast) };
      setToasts((prev) => [...prev.slice(-2), entry]);
      setTimeout(() => dismiss(id), entry.variant === 'error' ? 5000 : 3500);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-4 z-[120] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => {
          const style = styles[toast.variant] || styles.info;
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex animate-fade-up items-start gap-2.5 rounded-lg border bg-white p-3.5 shadow-pop ${style.ring}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} strokeWidth={2} />
              <div className="flex-1">
                <p className="text-[13px] font-semibold leading-5 text-ink">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-[11.5px] leading-5 text-muted">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="بستن پیام"
                className="rounded p-0.5 text-muted transition-colors hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
