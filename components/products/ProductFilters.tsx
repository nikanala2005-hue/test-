"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";

type Category = { name: string; slug: string; count: number };

const PRICE_RANGES = [
  { label: "زیر ۲۰۰ هزار تومان", min: "", max: "200000" },
  { label: "۲۰۰ تا ۵۰۰ هزار", min: "200000", max: "500000" },
  { label: "۵۰۰ هزار تا ۱ میلیون", min: "500000", max: "1000000" },
  { label: "بالای ۱ میلیون", min: "1000000", max: "" },
];

export function ProductFilters({
  categories,
  brands,
  colors,
}: {
  categories: Category[];
  brands: { name: string; slug: string }[];
  colors: string[];
}) {
  const params = useSearchParams();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const current = {
    category: params.get("category") ?? "",
    brands: (params.get("brand") ?? "").split(",").filter(Boolean),
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    colors: (params.get("color") ?? "").split(",").filter(Boolean),
    inStock: params.get("inStock") === "1",
    discount: params.get("discount") === "1",
    rating: params.get("rating") ?? "",
  };

  const submit = () => {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const next = new URLSearchParams();
    const q = params.get("q");
    const sort = params.get("sort");
    if (q) next.set("q", q);
    if (sort) next.set("sort", sort);

    const category = data.get("category")?.toString();
    if (category) next.set("category", category);

    const brandValues = data.getAll("brand").map(String).filter(Boolean);
    if (brandValues.length) next.set("brand", brandValues.join(","));

    const colorValues = data.getAll("color").map(String).filter(Boolean);
    if (colorValues.length) next.set("color", colorValues.join(","));

    const min = data.get("min")?.toString();
    const max = data.get("max")?.toString();
    if (min) next.set("min", min);
    if (max) next.set("max", max);

    if (data.get("inStock")) next.set("inStock", "1");
    if (data.get("discount")) next.set("discount", "1");
    const rating = data.get("rating")?.toString();
    if (rating) next.set("rating", rating);

    router.push(`/products?${next.toString()}`);
  };

  return (
    <form ref={formRef} onChange={submit} className="space-y-5">
      <FilterBlock title="دسته‌بندی">
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
          <input type="radio" name="category" value="" defaultChecked={!current.category} className="accent-primary" />
          همه دسته‌ها
        </label>
        {categories.map((c) => (
          <label key={c.slug} className="flex cursor-pointer items-center justify-between gap-2 text-[13px] text-ink">
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="category"
                value={c.slug}
                defaultChecked={current.category === c.slug}
                className="accent-primary"
              />
              {c.name}
            </span>
            <span className="text-[11px] text-muted">{c.count}</span>
          </label>
        ))}
      </FilterBlock>

      <FilterBlock title="برند">
        {brands.map((b) => (
          <label key={b.slug} className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input
              type="checkbox"
              name="brand"
              value={b.slug}
              defaultChecked={current.brands.includes(b.slug)}
              className="accent-primary"
            />
            {b.name}
          </label>
        ))}
      </FilterBlock>

      <FilterBlock title="محدوده قیمت (تومان)">
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="min"
            defaultValue={current.min}
            placeholder="از"
            min={0}
            className="input h-9 px-2 text-xs"
            aria-label="حداقل قیمت"
          />
          <span className="text-muted">—</span>
          <input
            type="number"
            name="max"
            defaultValue={current.max}
            placeholder="تا"
            min={0}
            className="input h-9 px-2 text-xs"
            aria-label="حداکثر قیمت"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRICE_RANGES.map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => {
                const form = formRef.current;
                if (!form) return;
                (form.elements.namedItem("min") as HTMLInputElement).value = r.min;
                (form.elements.namedItem("max") as HTMLInputElement).value = r.max;
                submit();
              }}
              className="rounded-full bg-cream px-2.5 py-1 text-[10px] text-ink transition hover:bg-primary-tint hover:text-primary"
            >
              {r.label}
            </button>
          ))}
        </div>
      </FilterBlock>

      {colors.length > 0 && (
        <FilterBlock title="رنگ">
          <div className="flex flex-wrap gap-1.5">
            {colors.map((c) => (
              <label
                key={c}
                className="cursor-pointer rounded-full border border-line px-2.5 py-1 text-[11px] transition has-[:checked]:border-primary has-[:checked]:bg-primary-tint has-[:checked]:text-primary"
              >
                <input
                  type="checkbox"
                  name="color"
                  value={c}
                  defaultChecked={current.colors.includes(c)}
                  className="sr-only"
                />
                {c}
              </label>
            ))}
          </div>
        </FilterBlock>
      )}

      <FilterBlock title="سایر فیلترها">
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
          <input type="checkbox" name="inStock" value="1" defaultChecked={current.inStock} className="accent-primary" />
          فقط کالاهای موجود
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
          <input type="checkbox" name="discount" value="1" defaultChecked={current.discount} className="accent-primary" />
          فقط محصولات تخفیف‌دار
        </label>
      </FilterBlock>

      <FilterBlock title="امتیاز">
        {["4.5", "4", "3"].map((r) => (
          <label key={r} className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
            <input type="radio" name="rating" value={r} defaultChecked={current.rating === r} className="accent-primary" />
            {r} ستاره و بالاتر
          </label>
        ))}
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink">
          <input type="radio" name="rating" value="" defaultChecked={!current.rating} className="accent-primary" />
          همه امتیازها
        </label>
      </FilterBlock>

      <button
        type="button"
        onClick={() => router.push("/products")}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line py-2 text-xs font-semibold text-muted transition hover:border-primary/40 hover:text-primary"
      >
        <RotateCcw size={13} /> پاک کردن همه فیلترها
      </button>
    </form>
  );
}

function FilterBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line pb-4 last:border-0 last:pb-0">
      <p className="mb-2.5 text-[13px] font-bold text-ink">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}
