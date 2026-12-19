import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { Breadcrumbs } from '@/components/layout/Header';
import { ProductCard } from '@/components/product/ProductCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'کالکشن‌ها',
  description:
    'کالکشن‌های منتخب ماجوری؛ کیف و کفش زنانه، مردانه، کیف‌های کلاسیک و اکسسوری چرم دست‌دوز.',
};

const COLLECTIONS = [
  {
    label: 'WOMEN',
    title: 'کالکشن زنانه',
    subtitle: 'ظرافت در هر دوخت؛ کیف‌هایی برای روزهای شلوغ و شب‌های خاص.',
    href: '/shop?category=women-bags',
    image: '/images/editorial/collection-women.jpg',
  },
  {
    label: 'MEN',
    title: 'کالکشن مردانه',
    subtitle: 'کلاسیک و ماندگار؛ کفش‌ها و کیف‌های چرم برای استایل روزمره و رسمی.',
    href: '/shop?category=men-shoes',
    image: '/images/editorial/collection-men.jpg',
  },
  {
    label: 'CLASSIC',
    title: 'کیف‌های کلاسیک',
    subtitle: 'فرم‌های بی‌زمان که سال‌ها در کمد شما می‌مانند.',
    href: '/shop?category=handbags',
    image: '/images/editorial/detail-3.jpg',
  },
  {
    label: 'ACCESSORIES',
    title: 'اکسسوری چرم',
    subtitle: 'کیف پول، کمربند و جزئیاتی که استایل را کامل می‌کنند.',
    href: '/shop?category=accessories',
    image: '/images/editorial/detail-1.jpg',
  },
];

export default async function CollectionsPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      category: true,
      variants: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  return (
    <div className="container-luxe">
      <div className="border-b border-line py-5">
        <Breadcrumbs items={[{ label: 'کالکشن‌ها' }]} />
      </div>

      <header className="pt-12 sm:pt-16">
        <p className="eyebrow">COLLECTIONS</p>
        <h1 className="mt-4 max-w-2xl text-[26px] font-semibold leading-[1.55] text-ink sm:text-[36px]">
          کالکشن‌های ماجوری
        </h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-muted">
          چهار انتخاب ساده برای شروع؛ از کیف‌های زنانه با فرم‌های نرم تا کفش‌های چرم مردانه و اکسسوری‌های کوچک که
          استایل را کامل می‌کنند.
        </p>
      </header>

      <section className="mt-10 grid gap-5 sm:grid-cols-2 sm:gap-8" aria-label="کالکشن‌های منتخب">
        {COLLECTIONS.map((collection) => (
          <Link key={collection.title} href={collection.href} className="group block overflow-hidden">
            <div className="relative overflow-hidden bg-cream-100">
              <div className="aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={collection.image}
                  alt={collection.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-[10px] tracking-[0.32em] text-cream-200/75">{collection.label}</p>
                <h2 className="mt-2.5 text-[19px] font-semibold text-cream-100 sm:text-[23px]">
                  {collection.title}
                </h2>
                <p className="mt-2 max-w-sm text-[11.5px] leading-7 text-cream-200/85">{collection.subtitle}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-[11.5px] text-cream-100">
                  مشاهده کالکشن
                  <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-16 border-t border-line pt-12 pb-24" aria-labelledby="newest-products-title">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">تازه رسیده</p>
            <h2 id="newest-products-title" className="mt-2 text-[20px] font-semibold text-ink sm:text-[25px]">
              تازه‌ترین محصولات
            </h2>
            <p className="mt-2 max-w-xl text-[12px] leading-7 text-muted">
              چهار قطعه از آخرین ساخته‌های کارگاه ماجوری، آماده برای تجربه‌شدن.
            </p>
          </div>
          <Link href="/shop?sort=newest" className="group inline-flex items-center gap-2 text-[12px] text-ink hover:text-muted">
            همه محصولات
            <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="border border-line bg-cream-50 px-6 py-12 text-center">
            <p className="text-[13px] text-ink">در حال آماده‌سازی محصولات تازه هستیم</p>
            <p className="mx-auto mt-2 max-w-md text-[11.5px] leading-7 text-muted">
              کالکشن جدید به‌زودی منتشر می‌شود. تا آن زمان می‌توانید محصولات موجود را در فروشگاه ببینید.
            </p>
            <Link href="/shop" className="btn-outline mt-6">
              مشاهده فروشگاه
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
