'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';

type Item = { id: string; slug: string; name: string; image: string; price: number };

const KEY = 'majori:recently-viewed';

export function RecentlyViewed({ current }: { current: Item }) {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let list: Item[] = [];
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) list = JSON.parse(raw);
    } catch {
      list = [];
    }
    const next = [current, ...list.filter((i) => i.id !== current.id)].slice(0, 6);
    setItems(next.filter((i) => i.id !== current.id).slice(0, 5));
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [current]);

  if (items.length === 0) return null;

  return (
    <section className="container-luxe mt-20">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="text-[19px] font-semibold text-ink">بازدیدهای اخیر شما</h2>
        <Link href="/shop" className="text-[12px] text-muted hover:text-ink">
          مشاهده فروشگاه
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <Link key={item.id} href={`/product/${item.slug}`} className="group">
            <div className="aspect-square overflow-hidden bg-cream-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
              />
            </div>
            <p className="mt-2.5 line-clamp-1 text-[12px] text-ink">{item.name}</p>
            <p className="mt-1 text-[11.5px] text-muted">{formatPrice(item.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
