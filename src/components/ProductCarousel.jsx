'use client';

import { useRef } from 'react';
import ProductCard from './ProductCard';
import { ChevronIcon } from './Icons';

export default function ProductCarousel({ products, itemClass = 'w-[210px] sm:w-[240px]' }) {
  const trackRef = useRef(null);

  const scrollBy = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const amount = Math.max(track.clientWidth * 0.8, 240);
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 sm:gap-4"
      >
        {products.map((product, index) => (
          <div key={`${product.id}-${index}`} className={`shrink-0 snap-start ${itemClass}`}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="بعدی"
        className="absolute -left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-100 bg-white text-ink shadow-lift transition hover:bg-brand hover:text-white lg:flex"
      >
        <ChevronIcon direction="left" className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="قبلی"
        className="absolute -right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-100 bg-white text-ink shadow-lift transition hover:bg-brand hover:text-white lg:flex"
      >
        <ChevronIcon direction="right" className="h-4 w-4" />
      </button>
    </div>
  );
}
