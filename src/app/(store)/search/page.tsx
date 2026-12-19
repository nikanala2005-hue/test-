import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumbs } from '@/components/layout/Header';
import { formatNumber } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'جستجو' };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = (q || '').trim();

  const products = term
    ? await prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: term } },
            { nameEn: { contains: term } },
            { description: { contains: term } },
            { category: { name: { contains: term } } },
          ],
        },
        include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, variants: true },
        take: 24,
      })
    : [];

  return (
    <div className="container-luxe py-10">
      <Breadcrumbs items={[{ label: 'جستجو' }]} />
      <h1 className="mt-6 text-[24px] font-semibold text-ink">
        {term ? `نتایج جستجو برای «${term}»` : 'جستجو در ماجوری'}
      </h1>
      {term ? <p className="mt-2 text-[12px] text-muted">{formatNumber(products.length)} محصول پیدا شد</p> : null}

      {!term ? (
        <div className="mt-10 max-w-lg">
          <form action="/search" className="flex items-center border-b border-ink pb-2">
            <input
              name="q"
              placeholder="نام محصول، دسته‌بندی یا کالکشن…"
              className="flex-1 bg-transparent text-[14px] outline-none"
              autoFocus
            />
            <button type="submit" className="text-[12px] text-ink">
              جستجو
            </button>
          </form>
          <p className="mt-8 text-[12px] text-muted">جستجوهای محبوب</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['کیف دوشی', 'کفش لوفر', 'کیف پول چرم', 'کوله‌پشتی'].map((item) => (
              <Link
                key={item}
                href={`/search?q=${encodeURIComponent(item)}`}
                className="border border-line px-3 py-1.5 text-[11.5px] text-ink hover:border-ink"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center border border-line py-20 text-center">
          <p className="text-[15px] font-medium text-ink">نتیجه‌ای پیدا نشد</p>
          <p className="mt-2 max-w-sm text-[12px] leading-6 text-muted">
            برای «{term}» محصولی یافت نشد. املای عبارت را بررسی کنید یا از دسته‌بندی‌ها استفاده کنید.
          </p>
          <Link href="/shop" className="btn-outline mt-6">
            مشاهده همه محصولات
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
