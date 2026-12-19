'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { X } from 'lucide-react';
import { COLOR_FILTERS, SIZE_FILTERS } from '@/lib/constants';
import { formatNumber } from '@/lib/format';

export type FilterCategory = { slug: string; name: string; count?: number };

const PRICE_RANGES = [
  { label: 'زیر ۲ میلیون', min: 0, max: 2000000 },
  { label: '۲ تا ۵ میلیون', min: 2000000, max: 5000000 },
  { label: '۵ تا ۸ میلیون', min: 5000000, max: 8000000 },
  { label: 'بالای ۸ میلیون', min: 8000000, max: '' },
];

export function FiltersContent({
  categories,
  onNavigate,
}: {
  categories: FilterCategory[];
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
      next.delete('page');
      router.push(`/shop?${next.toString()}`, { scroll: false });
      onNavigate?.();
    },
    [params, router, onNavigate]
  );

  const current = (key: string) => params.get(key) || '';
  const category = current('category');
  const color = current('color');
  const size = current('size');
  const min = current('min');
  const max = current('max');
  const discount = current('discount') === '1';
  const inStock = current('inStock') === '1';

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-[12px] font-semibold text-ink">دسته‌بندی</p>
        <ul className="space-y-2">
          <li>
            <button
              type="button"
              onClick={() => setParam('category', null)}
              className={`text-[12.5px] transition-colors ${!category ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              همه محصولات
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.slug} className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setParam('category', cat.slug)}
                className={`text-[12.5px] transition-colors ${
                  category === cat.slug ? 'font-medium text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {cat.name}
              </button>
              {typeof cat.count === 'number' ? (
                <span className="text-[10.5px] text-muted/60">{formatNumber(cat.count)}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-line pt-6">
        <p className="mb-3 text-[12px] font-semibold text-ink">محدوده قیمت</p>
        <ul className="space-y-2">
          {PRICE_RANGES.map((range) => {
            const active = min === String(range.min) && max === String(range.max);
            return (
              <li key={range.label}>
                <button
                  type="button"
                  onClick={() =>
                    active
                      ? (setParam('min', null), setParam('max', null))
                      : (() => {
                          const next = new URLSearchParams(params.toString());
                          next.set('min', String(range.min));
                          if (range.max === '') next.delete('max');
                          else next.set('max', String(range.max));
                          next.delete('page');
                          router.push(`/shop?${next.toString()}`, { scroll: false });
                          onNavigate?.();
                        })()
                  }
                  className={`text-[12.5px] transition-colors ${
                    active ? 'font-medium text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-line pt-6">
        <p className="mb-3 text-[12px] font-semibold text-ink">رنگ</p>
        <div className="flex flex-wrap gap-2">
          {COLOR_FILTERS.map((c) => {
            const active = color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setParam('color', active ? null : c.name)}
                aria-pressed={active}
                title={c.name}
                className={`flex items-center gap-1.5 border px-2 py-1 text-[11px] transition-colors ${
                  active ? 'border-ink bg-ink text-cream-100' : 'border-line text-muted hover:border-ink'
                }`}
              >
                <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-line pt-6">
        <p className="mb-3 text-[12px] font-semibold text-ink">سایز</p>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_FILTERS.map((s) => {
            const active = size === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setParam('size', active ? null : s)}
                aria-pressed={active}
                className={`h-8 min-w-9 border px-2 text-[11.5px] transition-colors ${
                  active ? 'border-ink bg-ink text-cream-100' : 'border-line text-muted hover:border-ink'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-ink">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setParam('inStock', e.target.checked ? '1' : null)}
            className="h-3.5 w-3.5 accent-ink-900"
          />
          فقط کالاهای موجود
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-ink">
          <input
            type="checkbox"
            checked={discount}
            onChange={(e) => setParam('discount', e.target.checked ? '1' : null)}
            className="h-3.5 w-3.5 accent-ink-900"
          />
          فقط محصولات تخفیف‌دار
        </label>
      </div>

      {(category || color || size || min || max || discount || inStock) ? (
        <button
          type="button"
          onClick={() => {
            router.push('/shop', { scroll: false });
            onNavigate?.();
          }}
          className="flex items-center gap-1.5 text-[11.5px] text-muted underline underline-offset-4 hover:text-ink"
        >
          <X size={12} />
          حذف همه فیلترها
        </button>
      ) : null}
    </div>
  );
}
