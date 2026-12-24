'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const OPTIONS = [
  { value: 'popular', label: 'محبوب‌ترین' },
  { value: 'newest', label: 'جدیدترین' },
  { value: 'cheapest', label: 'ارزان‌ترین' },
  { value: 'expensive', label: 'گران‌ترین' },
  { value: 'discount', label: 'بیشترین تخفیف' },
];

export default function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const value = params.get('sort') ?? 'popular';

  const handleChange = (event) => {
    const next = new URLSearchParams(params.toString());
    next.set('sort', event.target.value);
    next.delete('page');
    router.push(`${pathname}?${next.toString()}`);
  };

  return (
    <label className="flex items-center gap-2 text-xs font-bold text-muted">
      مرتب‌سازی:
      <select value={value} onChange={handleChange} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-ink outline-none focus:border-brand">
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
