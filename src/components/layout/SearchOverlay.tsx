'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { formatPrice } from '@/lib/format';

type Suggestion = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
};

const POPULAR = ['کیف دوشی', 'کفش لوفر', 'کیف پول چرم', 'کوله‌پشتی', 'کیف دستی'];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [term, setTerm] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    try {
      const raw = localStorage.getItem('majori:recent-searches');
      if (raw) setRecent(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = term.trim();
    if (q.length < 2) {
      setItems([]);
      return;
    }
    setLoading(true);
    const id = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((data) => setItems(data.items || []))
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(id);
  }, [term, open]);

  function submit(value: string) {
    const q = value.trim();
    if (!q) return;
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem('majori:recent-searches', JSON.stringify(next));
    } catch {
      /* ignore */
    }
    onClose();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[160]" role="dialog" aria-modal="true" aria-label="جستجو">
      <button type="button" aria-label="بستن جستجو" onClick={onClose} className="absolute inset-0 animate-fade-in bg-ink-900/40" />
      <div className="relative animate-fade-up bg-white">
        <div className="container-luxe py-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(term);
            }}
            className="flex items-center gap-3 border-b border-ink pb-3"
          >
            <Search size={18} className="text-muted" />
            <input
              ref={inputRef}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="نام محصول، دسته‌بندی یا کالکشن را جستجو کنید…"
              className="flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70"
            />
            <button type="button" onClick={onClose} aria-label="بستن" className="text-muted hover:text-ink">
              <X size={18} />
            </button>
          </form>

          <div className="mt-6 max-h-[62vh] overflow-y-auto">
            {term.trim().length < 2 ? (
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="eyebrow mb-3">جستجوهای محبوب</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => submit(p)}
                        className="border border-line px-3 py-1.5 text-[12px] text-ink transition-colors hover:border-ink hover:bg-cream-100"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                {recent.length > 0 ? (
                  <div>
                    <p className="eyebrow mb-3">جستجوهای اخیر</p>
                    <ul className="space-y-2">
                      {recent.map((r) => (
                        <li key={r}>
                          <button
                            type="button"
                            onClick={() => submit(r)}
                            className="text-[13px] text-muted transition-colors hover:text-ink"
                          >
                            {r}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div key={i} className="flex gap-3">
                    <div className="skeleton h-20 w-20" />
                    <div className="flex-1 space-y-2 py-2">
                      <div className="skeleton h-3 w-2/3" />
                      <div className="skeleton h-3 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-muted">
                نتیجه‌ای برای «{term}» پیدا نشد. عبارت دیگری را امتحان کنید.
              </p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 border border-transparent p-1 transition-colors hover:border-line hover:bg-cream-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} className="h-20 w-20 object-cover" />
                      <div>
                        <p className="text-[11px] text-muted">{item.category}</p>
                        <p className="text-[13px] font-medium text-ink">{item.name}</p>
                        <p className="mt-1 text-[12px] text-ink">{formatPrice(item.price)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
