'use client';

import { Minus, Plus } from 'lucide-react';

export function QuantityStepper({
  value,
  onChange,
  max = 99,
  size = 'md',
}: {
  value: number;
  onChange: (next: number) => void;
  max?: number;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  return (
    <div className="inline-flex items-center border border-line">
      <button
        type="button"
        onClick={() => onChange(Math.min(value + 1, max))}
        disabled={value >= max}
        className={`${dim} flex items-center justify-center text-ink transition-colors hover:bg-cream-100 disabled:opacity-40`}
        aria-label="افزایش تعداد"
      >
        <Plus size={14} />
      </button>
      <span className="w-10 text-center text-[13px] tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className={`${dim} flex items-center justify-center text-ink transition-colors hover:bg-cream-100 disabled:opacity-40`}
        aria-label="کاهش تعداد"
      >
        <Minus size={14} />
      </button>
    </div>
  );
}
