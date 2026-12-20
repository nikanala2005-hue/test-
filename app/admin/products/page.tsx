import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toFaDigits } from "@/lib/format";
import { ProductsTable } from "@/components/admin/ProductsTable";

export const metadata: Metadata = { title: "مدیریت محصولات", robots: { index: false } };

const PAGE_SIZE = 20;

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const where = q
    ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }] }
    : {};

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-extrabold">
          محصولات <span className="text-[11px] font-medium text-muted">({toFaDigits(total)})</span>
        </h1>
        <Link href="/admin/products/new" className="btn-primary px-4 py-2 text-xs">
          <Plus size={14} /> محصول جدید
        </Link>
      </div>

      <form action="/admin/products" method="get" className="flex gap-2">
        <div className="relative flex-1">
          <input
            name="q"
            defaultValue={q}
            placeholder="جستجو بر اساس نام یا کد کالا…"
            className="input pr-9 text-[12px]"
          />
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
        </div>
        <button type="submit" className="btn-outline px-4 py-2.5 text-xs">
          جستجو
        </button>
      </form>

      <ProductsTable
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          image: p.images[0]?.url ?? null,
          sku: p.sku,
          category: p.category.name,
          price: p.price,
          stock: p.stock,
          isActive: p.isActive,
        }))}
      />

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
          {Array.from({ length: totalPages }).map((_, i) => {
            const p = i + 1;
            const href = `/admin/products?page=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
            return (
              <Link
                key={p}
                href={href}
                aria-current={p === page}
                className={`grid h-8 w-8 place-items-center rounded-xl text-[11px] font-semibold transition ${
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
    </div>
  );
}
