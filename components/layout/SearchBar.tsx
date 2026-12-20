"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Search, Sparkles, X } from "lucide-react";
import { formatToman } from "@/lib/format";

type Suggestion = {
  products: { name: string; slug: string; image: string; price: number }[];
  categories: { name: string; slug: string }[];
  brands: { name: string; slug: string }[];
};

const POPULAR = ["دفتر یادداشت", "خودکار ژله‌ای", "آبرنگ", "پلنر ۱۴۰۵", "کوله‌پشتی", "مداد رنگی"];

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem("pn_recent_searches") || "[]").slice(0, 5));
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setData(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        setData(await res.json());
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const submit = (term: string) => {
    const q = term.trim();
    if (!q) return;
    const next = [q, ...recent.filter((r) => r !== q)].slice(0, 5);
    setRecent(next);
    localStorage.setItem("pn_recent_searches", JSON.stringify(next));
    setOpen(false);
    router.push(`/products?q=${encodeURIComponent(q)}`);
  };

  const hasResults = !!data && (data.products.length || data.categories.length || data.brands.length);

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className="flex items-center gap-2 rounded-full border border-line bg-cream/70 py-1 pr-2 pl-1 transition focus-within:border-primary/40 focus-within:bg-white"
        role="search"
      >
        <Search size={17} className="mr-1 shrink-0 text-muted" aria-hidden="true" />
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="جستجو در میان بیش از هزاران محصول..."
          aria-label="جستجو در محصولات"
          className="h-9 w-full min-w-0 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted/80"
        />
        {value && (
          <button type="button" onClick={() => setValue("")} aria-label="پاک کردن جستجو" className="p-1 text-muted">
            <X size={15} />
          </button>
        )}
        <button type="submit" className="btn-primary h-9 shrink-0 px-4 text-xs">
          جستجو
        </button>
      </form>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-white p-4 shadow-lift animate-fade-up">
          {value.trim().length < 2 ? (
            <div className="space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
                  <Sparkles size={13} className="text-primary" /> جستجوهای پرطرفدار
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR.map((term) => (
                    <button
                      key={term}
                      onClick={() => submit(term)}
                      className="rounded-full bg-cream px-3 py-1.5 text-xs text-ink transition hover:bg-primary-tint hover:text-primary"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              {recent.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
                    <Clock size={13} /> جستجوهای اخیر
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        onClick={() => submit(term)}
                        className="rounded-full border border-line px-3 py-1.5 text-xs text-muted transition hover:border-primary/40 hover:text-primary"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : loading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-cream" />
              ))}
            </div>
          ) : hasResults ? (
            <div className="space-y-3">
              {data!.products.length > 0 && (
                <div className="space-y-1">
                  {data!.products.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/products/${p.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-cream"
                    >
                      <img src={p.image} alt={p.name} width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />
                      <span className="flex-1 text-[13px] font-medium">{p.name}</span>
                      <span className="text-xs font-bold text-primary">{formatToman(p.price)}</span>
                    </Link>
                  ))}
                </div>
              )}
              {(data!.categories.length > 0 || data!.brands.length > 0) && (
                <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                  {data!.categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/products?category=${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-primary-tint px-3 py-1 text-xs text-primary"
                    >
                      دسته: {c.name}
                    </Link>
                  ))}
                  {data!.brands.map((b) => (
                    <Link
                      key={b.slug}
                      href={`/products?brand=${b.slug}`}
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-blue-soft/60 px-3 py-1 text-xs text-navy"
                    >
                      برند: {b.name}
                    </Link>
                  ))}
                </div>
              )}
              <button
                onClick={() => submit(value)}
                className="w-full rounded-xl bg-cream py-2 text-xs font-semibold text-primary"
              >
                مشاهده همه نتایج «{value}»
              </button>
            </div>
          ) : (
            <div className="py-6 text-center text-sm text-muted">
              نتیجه‌ای برای «{value}» پیدا نشد.
              <button onClick={() => submit(value)} className="mt-2 block w-full text-xs font-semibold text-primary">
                جستجو در همه محصولات
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
