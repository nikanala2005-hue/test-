import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductPurchase } from '@/components/product/ProductPurchase';
import { ProductTabs } from '@/components/product/ProductTabs';
import { ReviewForm } from '@/components/product/ReviewForm';
import { RecentlyViewed } from '@/components/product/RecentlyViewed';
import { ProductCard } from '@/components/product/ProductCard';
import { Rating } from '@/components/ui/Rating';
import { Breadcrumbs } from '@/components/layout/Header';
import { formatDate, formatNumber, formatPrice, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: 'asc' } }, category: true },
  });
  if (!product) return { title: 'محصول یافت نشد' };
  return {
    title: product.name,
    description: product.shortDescription || product.description.slice(0, 150),
    openGraph: {
      title: `${product.name} | MAJORI`,
      description: product.shortDescription || undefined,
      images: product.images[0]?.url ? [product.images[0].url] : undefined,
      type: 'website',
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      category: true,
      variants: true,
      reviews: { orderBy: { createdAt: 'desc' }, take: 8 },
    },
  });

  if (!product || !product.isActive) notFound();

  const [related, session] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: product.id }, isActive: true },
      include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, variants: true },
      take: 4,
      orderBy: { soldCount: 'desc' },
    }),
    getSession(),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.shortDescription || product.description,
    sku: product.sku,
    brand: { '@type': 'Brand', name: 'MAJORI' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IRR',
      price: product.price * 10,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating:
      product.reviewCount > 0
        ? { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount }
        : undefined,
  };

  return (
    <div className="container-luxe pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs
        items={[
          { label: 'فروشگاه', href: '/shop' },
          { label: product.category.name, href: `/shop?category=${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="mt-7 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-[200px] lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div>
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="text-[11px] tracking-wide text-muted hover:text-ink"
          >
            {product.category.name}
          </Link>
          <h1 className="mt-2 text-[24px] font-semibold leading-9 text-ink sm:text-[28px]">{product.name}</h1>
          {product.nameEn ? (
            <p className="mt-1 font-display text-[15px] tracking-wide text-muted">{product.nameEn}</p>
          ) : null}

          <div className="mt-4 flex items-center gap-4">
            <Rating value={product.rating} count={product.reviewCount} showValue />
            <span className="h-3 w-px bg-line" />
            <span className="text-[11.5px] text-muted">کد کالا: {product.sku}</span>
          </div>

          {product.shortDescription ? (
            <p className="mt-5 text-[12.5px] leading-7 text-muted">{product.shortDescription}</p>
          ) : null}

          <div className="mt-7">
            <ProductPurchase
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                image: product.images[0]?.url || '',
                variants: product.variants,
              }}
            />
          </div>

          <div className="mt-9">
            <ProductTabs
              sections={[
                {
                  title: 'توضیحات محصول',
                  content: <p className="whitespace-pre-line">{product.description}</p>,
                },
                {
                  title: 'مشخصات',
                  content: (
                    <dl className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-[11px] text-muted">جنس</dt>
                        <dd className="mt-0.5 text-ink">{product.material || 'چرم طبیعی'}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">ابعاد</dt>
                        <dd className="mt-0.5 text-ink">{product.dimensions || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">رنگ‌بندی</dt>
                        <dd className="mt-0.5 text-ink">
                          {Array.from(new Set(product.variants.map((v) => v.color))).join('، ') || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-muted">دسته‌بندی</dt>
                        <dd className="mt-0.5 text-ink">{product.category.name}</dd>
                      </div>
                    </dl>
                  ),
                },
                {
                  title: 'مراقبت از چرم',
                  content: <p>{product.care}</p>,
                },
                {
                  title: 'ارسال و بازگشت',
                  content: (
                    <div className="space-y-3">
                      <p>
                        ارسال با پست پیشتاز (۳ تا ۵ روز کاری) و ارسال اکسپرس (۱ تا ۲ روز کاری در تهران و کرج). ارسال
                        برای سفارش‌های بالای ۵٫۰۰۰٫۰۰۰ تومان رایگان است.
                      </p>
                      <p>
                        امکان بازگشت کالا تا ۷ روز پس از دریافت، در صورت عدم استفاده و سالم بودن بسته‌بندی، وجود دارد.
                      </p>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="mt-6 flex items-center gap-2 border border-line bg-cream-50 px-4 py-3 text-[11.5px] text-muted">
            <ShieldCheck size={15} className="text-ink-700" />
            تضمین اصالت کالا و پرداخت امن
            <Sparkles size={14} className="mr-auto text-cream-300" />
          </div>
        </div>
      </div>

      <section className="mt-20 border-t border-line pt-12">
        <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
          <div>
            <h2 className="text-[19px] font-semibold text-ink">نظرات مشتریان</h2>
            <div className="mt-4 border border-line p-5 text-center">
              <p className="text-[34px] font-semibold text-ink">{formatNumber(product.rating)}</p>
              <Rating value={product.rating} className="mt-1 justify-center" />
              <p className="mt-2 text-[11px] text-muted">بر اساس {toFa(product.reviewCount)} نظر ثبت‌شده</p>
            </div>
            <div className="mt-5">
              <ReviewForm productId={product.id} authenticated={Boolean(session)} />
            </div>
          </div>

          <div>
            {product.reviews.length === 0 ? (
              <p className="text-[12.5px] text-muted">هنوز نظری برای این محصول ثبت نشده است.</p>
            ) : (
              <ul className="divide-y divide-line">
                {product.reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex items-center justify-between">
                      <p className="text-[12.5px] font-medium text-ink">{review.authorName}</p>
                      <span className="text-[10.5px] text-muted">{formatDate(review.createdAt)}</span>
                    </div>
                    <Rating value={review.rating} className="mt-1.5" size={11} />
                    {review.title ? <p className="mt-2 text-[12.5px] font-medium text-ink">{review.title}</p> : null}
                    <p className="mt-1.5 text-[12.5px] leading-7 text-muted">{review.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mt-20">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-[19px] font-semibold text-ink">محصولات مرتبط</h2>
            <Link href={`/shop?category=${product.category.slug}`} className="text-[12px] text-muted hover:text-ink">
              مشاهده همه
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed
        current={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images[0]?.url || '',
          price: product.price,
        }}
      />
    </div>
  );
}
