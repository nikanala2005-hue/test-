"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/products";

export function SortSelect() {
  const params = useSearchParams();
  const router = useRouter();
  const current = params.get("sort") ?? "newest";

  return (
    <label className="flex items-center gap-2 text-xs text-muted">
      <span className="hidden sm:inline">مرتب‌سازی:</span>
      <select
        value={current}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          next.set("sort", e.target.value);
          next.delete("page");
          router.push(`/products?${next.toString()}`);
        }}
        className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink outline-none focus:border-primary/50"
        aria-label="مرتب‌سازی محصولات"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
