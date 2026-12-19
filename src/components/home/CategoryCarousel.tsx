'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type CategoryItem = { id: string; slug: string; name: string; image: string };

export function CategoryCarousel({ categories }: { categories: CategoryItem[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.7, 520), behavior: 'smooth' });
  }

  return (
    <div className="relative">
      <div className="mb-6 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="دسته‌بندی‌های بعدی"
          className="flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream-100"
        >
          <ChevronRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="دسته‌بندی‌های قبلی"
          className="flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream-100"
        >
          <ChevronLeft size={15} />
        </button>
      </div>
      <div
        ref={scroller}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 sm:gap-7"
      >
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group flex w-[104px] shrink-0 snap-start flex-col items-center text-center sm:w-[128px]"
          >
            <div className="relative h-[104px] w-[104px] overflow-hidden rounded-full bg-cream-100 ring-1 ring-line transition-all duration-500 ease-luxe group-hover:ring-ink sm:h-[128px] sm:w-[128px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-110"
              />
            </div>
            <span className="mt-3.5 text-[12.5px] text-ink transition-colors group-hover:text-muted">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
