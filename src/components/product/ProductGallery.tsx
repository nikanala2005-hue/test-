'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

export function ProductGallery({ images, name }: { images: { url: string; alt?: string | null }[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const list = images.length ? images : [{ url: '/images/products/bag-01.jpg', alt: name }];

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false);
      if (e.key === 'ArrowLeft') setIndex((i) => (i + 1) % list.length);
      if (e.key === 'ArrowRight') setIndex((i) => (i - 1 + list.length) % list.length);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoom, list.length]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row-reverse sm:gap-5">
      <div className="relative flex-1 overflow-hidden bg-cream-100">
        <div
          className="relative aspect-square w-full cursor-zoom-in"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setPos({
              x: ((e.clientX - rect.left) / rect.width) * 100,
              y: ((e.clientY - rect.top) / rect.height) * 100,
            });
          }}
          onClick={() => setZoom(true)}
          role="button"
          tabIndex={0}
          aria-label="بزرگ‌نمایی تصویر"
          onKeyDown={(e) => e.key === 'Enter' && setZoom(true)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={list[index].url}
            alt={list[index].alt || name}
            className="h-full w-full object-cover transition-transform duration-500 ease-luxe"
            style={
              hover
                ? { transform: 'scale(1.6)', transformOrigin: `${pos.x}% ${pos.y}%` }
                : { transform: 'scale(1)' }
            }
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoom(true);
            }}
            aria-label="نمایش تمام‌صفحه"
            className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center bg-white/85 text-ink transition-colors hover:bg-white"
          >
            <Expand size={15} />
          </button>
        </div>

        {list.length > 1 ? (
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % list.length)}
              aria-label="تصویر بعدی"
              className="flex h-8 w-8 items-center justify-center bg-white/85 text-ink hover:bg-white"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)}
              aria-label="تصویر قبلی"
              className="flex h-8 w-8 items-center justify-center bg-white/85 text-ink hover:bg-white"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex gap-3 overflow-x-auto sm:w-[88px] sm:flex-col sm:overflow-visible">
        {list.map((img, i) => (
          <button
            key={`${img.url}-${i}`}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`تصویر ${i + 1}`}
            aria-current={i === index}
            className={`h-20 w-20 shrink-0 overflow-hidden border transition-colors ${
              i === index ? 'border-ink' : 'border-transparent hover:border-line'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {zoom ? (
        <div className="fixed inset-0 z-[200] flex flex-col bg-ink-900/95 p-4" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[12px] text-cream-200">
              {new Intl.NumberFormat('fa-IR').format(index + 1)} / {new Intl.NumberFormat('fa-IR').format(list.length)}
            </span>
            <button type="button" onClick={() => setZoom(false)} aria-label="بستن" className="text-cream-100">
              <X size={22} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={list[index].url} alt={name} className="max-h-full max-w-full object-contain" />
            {list.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i + 1) % list.length)}
                  aria-label="تصویر بعدی"
                  className="absolute right-2 flex h-11 w-11 items-center justify-center border border-cream-100/30 text-cream-100 hover:bg-cream-100 hover:text-ink"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)}
                  aria-label="تصویر قبلی"
                  className="absolute left-2 flex h-11 w-11 items-center justify-center border border-cream-100/30 text-cream-100 hover:bg-cream-100 hover:text-ink"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
