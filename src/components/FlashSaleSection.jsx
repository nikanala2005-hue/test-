'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCarousel from './ProductCarousel';
import { BoltIcon, ChevronDownIcon } from './Icons';
import { toFa } from '@/lib/format';

function pad(value) {
  return String(value).padStart(2, '0');
}

export default function FlashSaleSection({ products = [] }) {
  const [open, setOpen] = useState(true);
  const [remaining, setRemaining] = useState({ h: '00', m: '00', s: '00' });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(end.getTime() - now.getTime(), 0);
      setRemaining({
        h: pad(Math.floor(diff / 3_600_000)),
        m: pad(Math.floor((diff % 3_600_000) / 60_000)),
        s: pad(Math.floor((diff % 60_000) / 1000)),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="shell mt-8">
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 bg-gradient-to-l from-[#a80f1c] to-brand px-4 py-3.5 text-white sm:px-5"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
              <BoltIcon className="h-4 w-4" />
            </span>
            <span className="text-sm font-extrabold sm:text-base">از تخفیف‌امون جا نمونی</span>
            <span className="hidden text-[11px] text-white/80 sm:inline">
              پیشنهادهای ویژه امروز با موجودی محدود
            </span>
          </span>

          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[11px] font-bold" dir="ltr">
              {[remaining.h, remaining.m, remaining.s].map((part, index) => (
                <span key={index} className="flex items-center gap-1">
                  <span className="min-w-[26px] rounded-lg bg-white/20 px-1.5 py-1 text-center font-mono text-xs">
                    {toFa(part)}
                  </span>
                  {index < 2 ? <span className="text-white/60">:</span> : null}
                </span>
              ))}
            </span>
            <ChevronDownIcon className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {open ? (
          <div className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">پیشنهاد شگفت‌انگیز</h2>
              <Link href="/shop?sort=discount" className="text-[11px] font-bold text-brand hover:underline">
                مشاهده همه
              </Link>
            </div>
            <ProductCarousel products={products} itemClass="w-[186px] sm:w-[220px]" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
