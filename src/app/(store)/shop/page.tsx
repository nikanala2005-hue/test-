import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/product/ProductCard';
import { FiltersContent } from '@/components/shop/FiltersContent';
import { ShopControls } from '@/components/shop/ShopControls';
import { Breadcrumbs } from '@/components/layout/Header';
import { toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'فروشگاه',
  description: 'خرید آنلاین کیف و کفش چرم دست‌دوز ماجوری — کیف زنانه، کیف مردانه، کفش چرم و اکسسوری.',
};

const PAGE_SIZE = 12;

type SearchParams = {
  category?: string;
  q?: string;
  color?: string;
  size?: string;
  min?: string;
  max?: string;
  sort?: string;
  discount?: string;
  inStock?: string;
  page?: string;
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));

  const where: Record<string, unknown> = { isActive: true };
  if (sp.category) where.category = { slug: sp.category };
  if (sp.q) {
    where.OR = [
      { name: { contains: sp.q } },
      { nameEn: { contains: sp.q } },
      { description: { contains: sp.q } },
      { category: { name: { contains: sp.q } } },
    ];
  }
  if (sp.color || sp.size) {
    where.variants = {
      some: {
        ...(sp.color ? { color: sp.color } : {}),
        ...(sp.size ? { size: sp.size } : {}),
      },
    };
  }
  if (sp.min || sp.max) {
    where.price = {
      ...(sp.min ? { gte: Number(sp.min) } : {}),
      ...(sp.max ? { lte: Number(sp.max) } : {}),
    };
  }
  if (sp.discount === '1') where.compareAtPrice = { not: null };
  if (sp.inStock === '1') where.stock = { gt: 0 };

  const orderBy =
    sp.sort === 'price-asc'
      ? { price: 'asc' as const }
      : sp.sort === 'price-desc'
        ? { price: 'desc' as const }
        : sp.sort === 'popular'
          ? { soldCount: 'desc' as const }
          : { createdAt: 'desc' as const };

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, variants: true },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: true } } } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategory = categories.find((c) => c.slug === sp.category);

  function pageHref(target: number) {
    const next = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      if (v && k !== 'page') next.set(k, String(v));
    });
    next.set('page', String(target));
    return `/shop?${next.toString()}`;
  }

  return (
    <div className="container-luxe pt-8">
      <Breadcrumbs items={[{ label: 'فروشگاه', href: '/shop' }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]} />

      <div className="mt-6 border-b border-line pb-7">
        <p className="eyebrow">MAJORI STORE</p>
        <h1 className="mt-3 text-[26px] font-semibold text-ink sm:text-[32px]">
          {activeCategory ? activeCategory.name : sp.q ? `نتایج جستجو برای «${sp.q}»` : 'همه محصولات'}
        </h1>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-7 text-muted">
          {activeCategory?.description ||
            'مجموعه‌ای از کیف و کفش چرم دست‌دوز با طراحی مینیمال، متریال اصیل و دوخت ماندگار.'}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[190px]">
            <FiltersContent categories={categories.map((c) => ({ slug: c.slug, name: c.name, count: c._count.products }))} />
          </div>
        </aside>

        <div>
          <ShopControls
            total={total}
            categories={categories.map((c) => ({ slug: c.slug, name: c.name, count: c._count.products }))}
          />

          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-line py-20 text-center">
              <p className="text-[15px] font-medium text-ink">محصولی با این مشخصات پیدا نشد</p>
              <p className="mt-2 text-[12px] text-muted">فیلترها را تغییر دهید یا همه محصولات را ببینید.</p>
              <Link href="/shop" className="btn-outline mt-6">
                مشاهده همه محصولات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 ? (
            <nav className="mt-14 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="border border-line px-3 py-2 text-[12px] text-ink hover:border-ink">
                  قبلی
                </Link>
              ) : null}
              {Array.from({ length: totalPages }).map((_, i) => {
                const n = i + 1;
                return (
                  <Link
                    key={n}
                    href={pageHref(n)}
                    aria-current={n === page}
                    className={`min-w-9 border px-2.5 py-2 text-center text-[12px] transition-colors ${
                      n === page ? 'border-ink bg-ink text-cream-100' : 'border-line text-ink hover:border-ink'
                    }`}
                  >
                    {toFa(n)}
                  </Link>
                );
              })}
              {page < totalPages ? (
                <Link href={pageHref(page + 1)} className="border border-line px-3 py-2 text-[12px] text-ink hover:border-ink">
                  بعدی
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
