"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardData } from "@/lib/types";

export function ProductCarousel({
  products,
  wishlistIds = [],
}: {
  products: ProductCardData[];
  wishlistIds?: string[];
}) {
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <div className="relative">
      <div className="absolute -top-11 left-0 hidden gap-1.5 sm:flex">
        <button
          onClick={() => scroller.current?.scrollBy({ left: 280, behavior: "smooth" })}
          aria-label="محصولات قبلی"
          className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-primary/40 hover:text-primary"
        >
          <ChevronRight size={16} />
        </button>
        <button
          onClick={() => scroller.current?.scrollBy({ left: -280, behavior: "smooth" })}
          aria-label="محصولات بعدی"
          className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-primary/40 hover:text-primary"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <div ref={scroller} className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[168px] shrink-0 snap-start sm:w-[200px] lg:w-[calc((100%-4*0.75rem)/5)]"
          >
            <ProductCard product={p} wishlisted={wishlistIds.includes(p.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
