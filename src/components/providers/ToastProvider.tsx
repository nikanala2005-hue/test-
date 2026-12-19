'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Check, Info, X } from 'lucide-react';

type Toast = { id: number; title: string; description?: string; tone: 'success' | 'error' | 'info' };

type ToastContextValue = {
  toast: (t: { title: string; description?: string; tone?: Toast['tone'] }) => void;
};

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, tone = 'success' }: { title: string; description?: string; tone?: Toast['tone'] }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      setTimeout(() => remove(id), 3600);
    },
    [remove]
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[200] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col gap-2 sm:left-6 sm:translate-x-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-fade-up items-start gap-3 border border-line bg-white px-4 py-3 shadow-[0_18px_40px_-24px_rgba(33,24,19,0.45)]"
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                t.tone === 'error' ? 'bg-rose-100 text-rose-700' : t.tone === 'info' ? 'bg-cream-200 text-ink' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {t.tone === 'error' ? <X size={12} /> : t.tone === 'info' ? <Info size={12} /> : <Check size={12} />}
            </span>
            <div className="flex-1">
              <p className="text-[13px] font-medium text-ink">{t.title}</p>
              {t.description ? <p className="mt-0.5 text-[12px] leading-5 text-muted">{t.description}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => remove(t.id)}
              className="text-muted transition-colors hover:text-ink"
              aria-label="بستن"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
