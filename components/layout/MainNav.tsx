"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Flame, Sparkles } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { formatToman } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";

type CategoryLink = { name: string; slug: string; color: string; count: number };

export function MainNav({
  categories,
  brands,
  featured,
}: {
  categories: CategoryLink[];
  brands: { name: string; slug: string }[];
  featured: ProductCardData[];
}) {
  const [openMega, setOpenMega] = useState<string | null>(null);
  const pathname = usePathname();

  return (
    <div className="relative hidden border-t border-line bg-white lg:block">
      <nav className="container-page flex items-center gap-1" aria-label="ناوبری اصلی">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("?")[0]);
          return (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setOpenMega(item.mega ?? null)}
              onMouseLeave={() => setOpenMega(null)}
            >
              <Link
                href={item.href}
                className={`flex items-center gap-1 px-3 py-3 text-[13px] font-medium transition ${
                  active ? "text-primary" : "text-ink hover:text-primary"
                }`}
                aria-expanded={item.mega ? openMega === item.mega : undefined}
              >
                {item.mega === "products" && <Sparkles size={14} className="text-yellow" />}
                {item.label}
                {item.mega && <ChevronDown size={13} className={`transition ${openMega === item.mega ? "rotate-180" : ""}`} />}
                {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />}
              </Link>

              {item.mega && openMega === item.mega && (
                <div className="absolute right-0 top-full z-50 w-[900px] max-w-[92vw] overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-lift animate-fade-up">
                  {item.mega === "products" ? (
                    <div className="grid grid-cols-12 gap-5">
                      <div className="col-span-4">
                        <p className="mb-2 text-xs font-bold text-muted">دسته‌بندی‌ها</p>
                        <ul className="space-y-1">
                          {categories.map((c) => (
                            <li key={c.slug}>
                              <Link
                                href={`/products?category=${c.slug}`}
                                className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[13px] text-ink transition hover:bg-cream hover:text-primary"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                                  {c.name}
                                </span>
                                <span className="text-[11px] text-muted">{c.count} کالا</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="col-span-3">
                        <p className="mb-2 text-xs font-bold text-muted">برندهای محبوب</p>
                        <ul className="space-y-1">
                          {brands.slice(0, 7).map((b) => (
                            <li key={b.slug}>
                              <Link
                                href={`/products?brand=${b.slug}`}
                                className="block rounded-lg px-2 py-1.5 text-[13px] text-ink transition hover:bg-cream hover:text-primary"
                              >
                                {b.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="col-span-5">
                        <p className="mb-2 text-xs font-bold text-muted">پیشنهاد ویژه PaperNest</p>
                        <div className="grid grid-cols-2 gap-3">
                          {featured.slice(0, 2).map((p) => (
                            <Link
                              key={p.id}
                              href={`/products/${p.slug}`}
                              className="group rounded-xl border border-line p-2 transition hover:border-primary/30"
                            >
                              <img
                                src={p.image}
                                alt={p.name}
                                width={160}
                                height={120}
                                className="h-24 w-full rounded-lg object-cover"
                              />
                              <p className="mt-2 line-clamp-1 text-xs font-medium">{p.name}</p>
                              <p className="mt-1 text-xs font-bold text-primary">{formatToman(p.price)} تومان</p>
                            </Link>
                          ))}
                        </div>
                        <Link
                          href="/products?discount=1"
                          className="mt-3 flex items-center justify-between rounded-xl bg-pink-soft px-3 py-2 text-xs font-bold text-primary"
                        >
                          <span className="flex items-center gap-1.5">
                            <Flame size={14} /> فروش ویژه این هفته
                          </span>
                          <span>مشاهده</span>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-12 gap-5">
                      <div className="col-span-5">
                        <p className="mb-2 text-xs font-bold text-muted">همه برندها</p>
                        <ul className="grid grid-cols-2 gap-1">
                          {brands.map((b) => (
                            <li key={b.slug}>
                              <Link
                                href={`/products?brand=${b.slug}`}
                                className="block rounded-lg px-2 py-1.5 text-[13px] text-ink transition hover:bg-cream hover:text-primary"
                              >
                                {b.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="col-span-7">
                        <div className="grid grid-cols-3 gap-3">
                          {featured.slice(0, 3).map((p) => (
                            <Link key={p.id} href={`/products/${p.slug}`} className="rounded-xl border border-line p-2">
                              <img src={p.image} alt={p.name} width={140} height={110} className="h-20 w-full rounded-lg object-cover" />
                              <p className="mt-2 line-clamp-1 text-[11px] font-medium">{p.name}</p>
                              <p className="mt-1 text-[11px] font-bold text-primary">{formatToman(p.price)}</p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
