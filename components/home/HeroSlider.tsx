"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  id: string;
  title: string;
  subtitle: string;
  badge: string | null;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  theme: string;
};

const THEMES: Record<string, { bg: string; blob1: string; blob2: string; chip: string }> = {
  blue: {
    bg: "bg-gradient-to-l from-blue-soft via-white to-pink-soft",
    blob1: "bg-yellow/40",
    blob2: "bg-turquoise/25",
    chip: "bg-white/80 text-primary",
  },
  pink: {
    bg: "bg-gradient-to-l from-pink-soft via-white to-yellow/30",
    blob1: "bg-turquoise/25",
    blob2: "bg-primary/10",
    chip: "bg-white/80 text-primary",
  },
  cream: {
    bg: "bg-gradient-to-l from-cream via-white to-turquoise-soft",
    blob1: "bg-pink/30",
    blob2: "bg-yellow/30",
    chip: "bg-white/80 text-primary",
  },
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = setInterval(next, 6500);
    return () => clearInterval(timer);
  }, [paused, next, slides.length]);

  if (slides.length === 0) return null;

  const slide = slides[index];
  const theme = THEMES[slide.theme] ?? THEMES.blue;

  return (
    <section className="container-page mt-4" aria-roledescription="carousel" aria-label="پیشنهادهای ویژه PaperNest">
      <div
        className={`relative overflow-hidden rounded-[28px] ${theme.bg} transition-colors duration-500`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > 40) (delta > 0 ? prev : next)();
          touchX.current = null;
        }}
      >
        <div className={`pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full blur-3xl ${theme.blob1}`} />
        <div className={`pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full blur-3xl ${theme.blob2}`} />

        <div className="relative grid items-center gap-6 px-6 py-8 md:grid-cols-2 md:gap-4 md:px-10 md:py-10">
          <div key={slide.id} className="animate-fade-up text-right">
            {slide.badge && (
              <span className={`chip mb-3 font-semibold shadow-sm ${theme.chip}`}>{slide.badge}</span>
            )}
            <h1 className="text-balance text-2xl font-extrabold leading-[1.5] text-ink sm:text-3xl md:text-[34px]">
              {slide.title}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-7 text-muted md:text-[15px]">{slide.subtitle}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={slide.ctaHref} className="btn-primary px-6 py-3 text-sm shadow-soft">
                {slide.ctaLabel}
                <ArrowLeft size={16} />
              </Link>
              <Link href="/products?discount=1" className="btn-outline bg-white/70 px-5 py-3 text-sm">
                تخفیف‌های این هفته
              </Link>
            </div>
          </div>

          <div className="relative order-first md:order-none">
            <div className="relative mx-auto aspect-[16/11] w-full max-w-[520px] overflow-hidden rounded-[24px] bg-white/40 shadow-lift">
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.title}
                width={1040}
                height={715}
                className="h-full w-full animate-fade-in object-cover"
                fetchPriority="high"
              />
            </div>
            <span className="absolute -bottom-3 right-4 hidden rounded-2xl bg-white/90 px-4 py-2 text-xs font-bold text-primary shadow-soft md:block">
              ارسال سریع به سراسر ایران
            </span>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              aria-label={`اسلاید ${i + 1}`}
              aria-current={i === index}
              className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-2 bg-navy/20 hover:bg-navy/40"}`}
            />
          ))}
        </div>

        {slides.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="اسلاید قبلی"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink shadow-soft transition hover:bg-white md:grid"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              aria-label="اسلاید بعدی"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink shadow-soft transition hover:bg-white md:grid"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
