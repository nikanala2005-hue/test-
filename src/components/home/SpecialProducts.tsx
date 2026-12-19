'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard, type CardProduct } from '@/components/product/ProductCard';

export function SpecialProducts({ products }: { products: CardProduct[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 900), behavior: 'smooth' });
  }

  return (
    <div className="relative">
      <div className="mb-6 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="محصولات بعدی"
          className="flex h-9 w-9 items-center justify-center border border-cream-100/25 text-cream-100 transition-colors hover:bg-cream-100 hover:text-ink-900"
        >
          <ChevronRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="محصولات قبلی"
          className="flex h-9 w-9 items-center justify-center border border-cream-100/25 text-cream-100 transition-colors hover:bg-cream-100 hover:text-ink-900"
        >
          <ChevronLeft size={15} />
        </button>
      </div>
      <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2">
        {products.map((product) => (
          <div key={product.id} className="w-[220px] shrink-0 snap-start sm:w-[248px] lg:w-[264px]">
            <ProductCard product={product} tone="dark" showRating={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
