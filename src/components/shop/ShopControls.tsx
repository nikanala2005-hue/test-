'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { FiltersContent, type FilterCategory } from './FiltersContent';
import { SORT_OPTIONS } from '@/lib/constants';
import { formatNumber } from '@/lib/format';

export function ShopControls({ total, categories }: { total: number; categories: FilterCategory[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const sort = params.get('sort') || 'newest';

  function changeSort(value: string) {
    const next = new URLSearchParams(params.toString());
    next.set('sort', value);
    next.delete('page');
    router.push(`/shop?${next.toString()}`, { scroll: false });
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-4">
        <p className="text-[12px] text-muted">
          {formatNumber(total)} محصول
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center gap-1.5 border border-line px-3 py-2 text-[11.5px] text-ink lg:hidden"
          >
            <SlidersHorizontal size={14} />
            فیلترها
          </button>
          <label className="flex items-center gap-2 text-[11.5px] text-muted">
            <span className="hidden sm:inline">مرتب‌سازی:</span>
            <select
              value={sort}
              onChange={(e) => changeSort(e.target.value)}
              className="border border-line bg-white px-2.5 py-2 text-[11.5px] text-ink outline-none focus:border-ink"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <Drawer open={open} onClose={() => setOpen(false)} title="فیلترها" side="right" width="max-w-sm">
        <div className="px-5 py-5">
          <FiltersContent categories={categories} onNavigate={() => setOpen(false)} />
        </div>
      </Drawer>
    </>
  );
}
