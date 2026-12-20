"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toFaDigits } from "@/lib/format";

type Category = { id: string; name: string; slug: string; image: string | null; color: string; count: number };

export function CategoryCarousel({ categories }: { categories: Category[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    scroller.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section className="container-page mt-10">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <span className="h-5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            دسته‌بندی محصولات
          </h2>
          <p className="mt-1 text-xs text-muted sm:text-sm">برای پیدا کردن سریع‌تر، از دسته‌بندی‌ها شروع کنید</p>
        </div>
        <div className="hidden gap-1.5 sm:flex">
          <button
            onClick={() => scroll(1)}
            aria-label="دسته‌های قبلی"
            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-primary/40 hover:text-primary"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => scroll(-1)}
            aria-label="دسته‌های بعدی"
            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-primary/40 hover:text-primary"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scroller}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2"
      >
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            className="group flex w-[104px] shrink-0 snap-start flex-col items-center gap-2 sm:w-[124px]"
          >
            <span
              className="relative grid h-[84px] w-[84px] place-items-center overflow-hidden rounded-full transition duration-300 group-hover:-translate-y-1 group-hover:shadow-soft sm:h-[96px] sm:w-[96px]"
              style={{ backgroundColor: c.color }}
            >
              {c.image ? (
                <img
                  src={c.image}
                  alt={c.name}
                  width={192}
                  height={192}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              ) : (
                <span className="text-2xl font-extrabold text-primary/40">{c.name.slice(0, 1)}</span>
              )}
            </span>
            <span className="line-clamp-2 text-center text-[12px] font-semibold leading-5 text-ink transition group-hover:text-primary">
              {c.name}
            </span>
            <span className="-mt-1 text-[10px] text-muted">{toFaDigits(c.count)} کالا</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
