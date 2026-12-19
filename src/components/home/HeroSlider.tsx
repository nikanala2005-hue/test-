'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { toFa } from '@/lib/format';

export type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback(
    (dir: number) => setIndex((i) => (i + dir + slides.length) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  if (!slides.length) return null;
  const active = slides[index];

  return (
    <section
      className="relative bg-cream-100"
      aria-roledescription="carousel"
      aria-label="کالکشن‌های ماجوری"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid lg:grid-cols-2">
        <div className="relative order-2 h-[320px] overflow-hidden sm:h-[420px] lg:order-1 lg:h-[640px]">
          {slides.map((slide, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.title}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1200ms] ease-luxe ${
                i === index ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
              }`}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-l from-ink-900/10 to-transparent" />
        </div>

        <div className="order-1 flex flex-col justify-center bg-cream-100 px-6 py-12 sm:px-12 lg:order-2 lg:px-16 xl:px-24">
          <div key={active.id} className="animate-fade-up">
            <p className="eyebrow text-muted">{active.eyebrow}</p>
            <h1 className="mt-5 text-[30px] font-semibold leading-[1.35] text-ink sm:text-[40px] xl:text-[48px]">
              {active.title}
            </h1>
            <p className="mt-5 max-w-md text-[13.5px] leading-8 text-muted">{active.description}</p>
            <Link href={active.ctaHref} className="btn-primary mt-9 group">
              {active.ctaLabel}
              <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`اسلاید ${i + 1}`}
                  aria-current={i === index}
                  className={`h-[2px] transition-all duration-500 ${
                    i === index ? 'w-10 bg-ink' : 'w-5 bg-ink/25 hover:bg-ink/50'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] tabular-nums text-muted">
                {toFa(index + 1)} / {toFa(slides.length)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="اسلاید بعدی"
                  className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream-100"
                >
                  <ChevronRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="اسلاید قبلی"
                  className="flex h-9 w-9 items-center justify-center border border-ink/15 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream-100"
                >
                  <ChevronLeft size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
