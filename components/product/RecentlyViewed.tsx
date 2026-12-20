"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { formatToman } from "@/lib/format";

export type ViewedItem = { id: string; slug: string; name: string; price: number; image: string };

const KEY = "pn_viewed";

export function ViewTracker({ item }: { item: ViewedItem }) {
  useEffect(() => {
    try {
      const list: ViewedItem[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      const next = [item, ...list.filter((x) => x.id !== item.id)].slice(0, 8);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [item]);
  return null;
}

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [items, setItems] = useState<ViewedItem[]>([]);

  useEffect(() => {
    try {
      const list: ViewedItem[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      setItems(list.filter((x) => x.id !== excludeId).slice(0, 5));
    } catch {
      setItems([]);
    }
  }, [excludeId]);

  if (items.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="section-title mb-4 flex items-center gap-2">
        <History size={18} className="text-primary" /> بازدیدهای اخیر شما
      </h2>
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
        {items.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="w-[140px] shrink-0 rounded-2xl border border-line p-2 transition hover:border-primary/30 hover:shadow-soft"
          >
            <img src={p.image} alt={p.name} width={140} height={140} loading="lazy" className="h-[110px] w-full rounded-xl object-cover" />
            <p className="mt-2 line-clamp-2 text-[11px] font-medium">{p.name}</p>
            <p className="mt-1 text-[11px] font-bold text-primary">{formatToman(p.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
