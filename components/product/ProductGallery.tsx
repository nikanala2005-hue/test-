"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn } from "lucide-react";

type Img = { url: string; alt: string };

export function ProductGallery({ images }: { images: Img[] }) {
  const list = images.length ? images : [{ url: "/images/products/notebooks.jpg", alt: "محصول" }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") setActive((i) => (i + 1) % list.length);
      if (e.key === "ArrowRight") setActive((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, list.length]);

  return (
    <div>
      <div
        className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-cream"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
        }}
      >
        <img
          src={list[active].url}
          alt={list[active].alt}
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-300"
          style={{ transform: zoom ? "scale(1.9)" : "scale(1)", transformOrigin: origin }}
        />
        <button
          onClick={() => setLightbox(true)}
          aria-label="نمایش تصویر در اندازه کامل"
          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm backdrop-blur transition hover:bg-white"
        >
          <Expand size={13} /> نمایش کامل
        </button>
        <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[10px] text-muted opacity-0 transition group-hover:opacity-100">
          <ZoomIn size={12} /> برای بزرگ‌نمایی حرکت دهید
        </span>
      </div>

      {list.length > 1 && (
        <div className="mt-3 flex gap-2">
          {list.map((img, i) => (
            <button
              key={img.url + i}
              onClick={() => setActive(i)}
              aria-label={`تصویر ${i + 1}`}
              aria-current={i === active}
              className={`h-16 w-16 overflow-hidden rounded-xl border-2 transition ${
                i === active ? "border-primary" : "border-transparent hover:border-line"
              }`}
            >
              <img src={img.url} alt={img.alt} width={64} height={64} loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[90] flex flex-col bg-navy/90 p-4" role="dialog" aria-label="نمایش تصویر">
          <div className="flex items-center justify-between text-white">
            <span className="text-xs">
              تصویر {active + 1} از {list.length}
            </span>
            <button onClick={() => setLightbox(false)} aria-label="بستن" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
              <X size={18} />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center">
            <img src={list[active].url} alt={list[active].alt} className="max-h-full max-w-full rounded-2xl object-contain" />
            {list.length > 1 && (
              <>
                <button
                  onClick={() => setActive((i) => (i + 1) % list.length)}
                  aria-label="تصویر بعدی"
                  className="absolute right-2 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight size={20} />
                </button>
                <button
                  onClick={() => setActive((i) => (i - 1 + list.length) % list.length)}
                  aria-label="تصویر قبلی"
                  className="absolute left-2 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
