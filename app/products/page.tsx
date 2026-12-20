import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getWishlistIds } from "@/lib/cart";
import { normalizeFa } from "@/lib/normalize";
import { PAGE_SIZE, productCardSelect, sortToOrderBy, toCard } from "@/lib/products";
import { toFaDigits } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { FilterDrawer } from "@/components/products/FilterDrawer";
import { SortSelect } from "@/components/products/SortSelect";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "محصولات | فروشگاه لوازم تحریر PaperNest",
  description: "همه محصولات PaperNest: دفتر، خودکار، لوازم هنری، لوازم مدرسه و اداری با امکان فیلتر و جستجوی سریع.",
  alternates: { canonical: "/products" },
};

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const category = one(sp.category);
  const brandList = one(sp.brand).split(",").filter(Boolean);
  const colorList = one(sp.color).split(",").filter(Boolean);
  const q = one(sp.q);
  const min = Number(one(sp.min)) || 0;
  const max = Number(one(sp.max)) || 0;
  const rating = Number(one(sp.rating)) || 0;
  const inStock = one(sp.inStock) === "1";
  const onlyDiscount = one(sp.discount) === "1";
  const sort = one(sp.sort) || "newest";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (category) where.category = { slug: category };
  if (brandList.length) where.brand = { slug: { in: brandList } };
  if (q) where.searchText = { contains: normalizeFa(q) };
  if (min || max) where.price = { ...(min ? { gte: min } : {}), ...(max ? { lte: max } : {}) };
  if (colorList.length) where.colors = { hasSome: colorList };
  if (inStock) where.stock = { gt: 0 };
  if (onlyDiscount) where.compareAtPrice = { not: null };
  if (rating) where.rating = { gte: rating };

  const [categories, brands, colorRows, total, products, wishlistIds, activeCategory] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.product.findMany({ where: { isActive: true }, select: { colors: true } }),
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: sortToOrderBy(sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: productCardSelect,
    }),
    getWishlistIds(),
    category ? prisma.category.findUnique({ where: { slug: category } }) : Promise.resolve(null),
  ]);

  const colors = Array.from(new Set(colorRows.flatMap((p) => p.colors))).slice(0, 12);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const buildUrl = (overrides: Record<string, string | null>) => {
    const next = new URLSearchParams();
    const base: Record<string, string> = {
      category,
      brand: brandList.join(","),
      color: colorList.join(","),
      q,
      min: min ? String(min) : "",
      max: max ? String(max) : "",
      rating: rating ? String(rating) : "",
      inStock: inStock ? "1" : "",
      discount: onlyDiscount ? "1" : "",
      sort,
    };
    Object.entries({ ...base, ...overrides }).forEach(([k, v]) => {
      if (v) next.set(k, v);
    });
    return `/products${next.toString() ? `?${next.toString()}` : ""}`;
  };

  const activeFilters: { label: string; href: string }[] = [];
  if (activeCategory) activeFilters.push({ label: `دسته: ${activeCategory.name}`, href: buildUrl({ category: null }) });
  brandList.forEach((slug) => {
    const b = brands.find((x) => x.slug === slug);
    activeFilters.push({
      label: `برند: ${b?.name ?? slug}`,
      href: buildUrl({ brand: brandList.filter((x) => x !== slug).join(",") || null }),
    });
  });
  colorList.forEach((c) => {
    activeFilters.push({
      label: `رنگ: ${c}`,
      href: buildUrl({ color: colorList.filter((x) => x !== c).join(",") || null }),
    });
  });
  if (min || max) activeFilters.push({ label: `قیمت: ${toFaDigits(min || 0)} تا ${toFaDigits(max || "بی‌نهایت")}`, href: buildUrl({ min: null, max: null }) });
  if (rating) activeFilters.push({ label: `${toFaDigits(rating)}+ ستاره`, href: buildUrl({ rating: null }) });
  if (inStock) activeFilters.push({ label: "فقط موجود", href: buildUrl({ inStock: null }) });
  if (onlyDiscount) activeFilters.push({ label: "تخفیف‌دار", href: buildUrl({ discount: null }) });
  if (q) activeFilters.push({ label: `جستجو: ${q}`, href: buildUrl({ q: null }) });

  const filterProps = {
    categories: categories.map((c) => ({ name: c.name, slug: c.slug, count: c._count.products })),
    brands,
    colors,
  };

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "محصولات", href: "/products" }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink sm:text-2xl">
            {activeCategory ? activeCategory.name : q ? `نتایج جستجو برای «${q}»` : "همه محصولات"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {activeCategory?.description ?? "فیلتر کنید و سریع‌تر به محصول مورد نظرتان برسید"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted sm:inline">{toFaDigits(total)} محصول</span>
          <FilterDrawer {...filterProps} activeCount={activeFilters.length} />
          <SortSelect />
        </div>
      </div>

      <div className="mt-5 flex gap-5">
        <aside className="hidden w-[240px] shrink-0 lg:block">
          <div className="sticky top-[150px] rounded-2xl border border-line bg-white p-4">
            <ProductFilters {...filterProps} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {activeFilters.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              {activeFilters.map((f) => (
                <Link
                  key={f.label}
                  href={f.href}
                  className="flex items-center gap-1 rounded-full bg-primary-tint px-2.5 py-1 text-[11px] text-primary transition hover:bg-primary hover:text-white"
                >
                  {f.label}
                  <X size={11} />
                </Link>
              ))}
              <Link href="/products" className="text-[11px] font-semibold text-muted underline transition hover:text-primary">
                حذف همه
              </Link>
            </div>
          )}

          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-16 text-center">
              <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-cream text-2xl">🔍</span>
              <p className="font-bold text-ink">محصولی با این فیلترها پیدا نشد</p>
              <p className="mt-1 text-xs text-muted">فیلترها را تغییر دهید یا همه محصولات را ببینید.</p>
              <Link href="/products" className="btn-primary mt-4 px-5 py-2 text-xs">
                مشاهده همه محصولات
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlistIds.includes(p.id)} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
                  {Array.from({ length: totalPages }).slice(0, 8).map((_, i) => {
                    const p = i + 1;
                    return (
                      <Link
                        key={p}
                        href={buildUrl({ page: String(p) })}
                        aria-current={p === page}
                        className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold transition ${
                          p === page
                            ? "bg-primary text-white"
                            : "border border-line text-ink hover:border-primary/40 hover:text-primary"
                        }`}
                      >
                        {toFaDigits(p)}
                      </Link>
                    );
                  })}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
