"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductFilters } from "@/components/products/ProductFilters";

export function FilterDrawer(props: {
  categories: { name: string; slug: string; count: number }[];
  brands: { name: string; slug: string }[];
  colors: string[];
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink lg:hidden"
      >
        <SlidersHorizontal size={15} /> فیلترها
        {props.activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-white">
            {props.activeCount}
          </span>
        )}
      </button>

      <div className={`fixed inset-0 z-[75] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-navy/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 right-0 flex w-[86%] max-w-[340px] flex-col bg-white transition-transform duration-300 ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-sm font-bold">فیلتر محصولات</span>
            <button onClick={() => setOpen(false)} aria-label="بستن فیلترها" className="rounded-full p-1.5 text-muted">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <ProductFilters {...props} />
          </div>
          <div className="border-t border-line p-3">
            <button onClick={() => setOpen(false)} className="btn-primary w-full py-2.5 text-sm">
              نمایش نتایج
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
