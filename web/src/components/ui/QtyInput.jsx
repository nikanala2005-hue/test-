import { Minus, Plus } from 'lucide-react';

export default function QtyInput({ value, onChange, max = 10, min = 1, size = 'md' }) {
  const pad = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <div className="inline-flex items-center rounded-[6px] border border-line bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="افزایش تعداد"
        className={`${pad} flex items-center justify-center text-ink transition-colors hover:bg-cloud disabled:opacity-40`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-8 text-center text-[13px] font-semibold tabular-nums">
        {new Intl.NumberFormat('fa-IR').format(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="کاهش تعداد"
        className={`${pad} flex items-center justify-center text-ink transition-colors hover:bg-cloud disabled:opacity-40`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
