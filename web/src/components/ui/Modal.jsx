import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' };

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-ink/50 backdrop-blur-[2px] animate-fade-in"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || 'پنجره'}
        className={`relative z-10 w-full ${widths[size] || widths.md} max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-pop animate-fade-up`}
      >
        {title ? (
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-[15px] font-bold text-ink">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="rounded p-1 text-muted transition-colors hover:bg-cloud hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="absolute left-3 top-3 z-20 rounded-full bg-white/90 p-1.5 text-ink shadow-sm transition-colors hover:bg-cloud"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div>{children}</div>
      </div>
    </div>,
    document.body
  );
}
