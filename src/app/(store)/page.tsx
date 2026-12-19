import Link from 'next/link';
import { BadgeCheck, RefreshCcw, ShieldCheck, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { HeroSlider } from '@/components/home/HeroSlider';
import { CategoryCarousel } from '@/components/home/CategoryCarousel';
import { SectionHeading } from '@/components/home/SectionHeading';
import { SpecialProducts } from '@/components/home/SpecialProducts';
import { EditorialBanners } from '@/components/home/EditorialBanners';
import { BrandStory } from '@/components/home/BrandStory';
import { BlogGrid } from '@/components/home/BlogGrid';
import { NewsletterForm } from '@/components/home/NewsletterForm';
import { ProductCard } from '@/components/product/ProductCard';

export const dynamic = 'force-dynamic';

const TRUST = [
  { icon: Truck, title: 'ارسال رایگان', text: 'برای سفارش‌های بالای ۵ میلیون تومان' },
  { icon: RefreshCcw, title: 'بازگشت ۷ روزه', text: 'بدون قید و شرط، در تمام ایران' },
  { icon: ShieldCheck, title: 'اصالت چرم', text: 'تضمین اصالت و گارانتی دوخت' },
  { icon: BadgeCheck, title: 'پرداخت امن', text: 'از طریق درگاه بانکی معتبر' },
];

export default async function HomePage() {
  const [slides, categories, specials, bestsellers, banners, posts] = await Promise.all([
    prisma.heroSlide.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({ where: { featured: true }, orderBy: { sortOrder: 'asc' }, take: 8 }),
    prisma.product.findMany({
      where: { isActive: true, compareAtPrice: { not: null } },
      include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, variants: true },
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, variants: true },
      orderBy: [{ bestseller: 'desc' }, { soldCount: 'desc' }],
      take: 10,
    }),
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.blogPost.findMany({ include: { category: true }, orderBy: { publishedAt: 'desc' }, take: 3 }),
  ]);

  return (
    <>
      <HeroSlider
        slides={slides.map((s) => ({
          id: s.id,
          eyebrow: s.eyebrow,
          title: s.title,
          description: s.description,
          ctaLabel: s.ctaLabel,
          ctaHref: s.ctaHref,
          image: s.image,
        }))}
      />

      <section className="border-b border-line bg-white">
        <div className="container-luxe grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <item.icon size={20} strokeWidth={1.4} className="shrink-0 text-ink-700" />
              <div>
                <p className="text-[12px] font-medium text-ink">{item.title}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-luxe pt-16 sm:pt-20">
        <SectionHeading
          eyebrow="دسته‌بندی‌ها"
          title="محبوب‌ترین دسته‌بندی‌ها"
          description="از کیف‌های دوشی روزمره تا کفش‌های رسمی؛ مجموعه‌ای که برای هر لحظه از روز طراحی شده است."
          href="/shop"
          linkLabel="مشاهده فروشگاه"
        />
        <CategoryCarousel
          categories={categories.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            image: c.image || '/images/products/bag-01.jpg',
          }))}
        />
      </section>

      <section className="mt-20 bg-ink-900 py-16 sm:py-20">
        <div className="container-luxe">
          <SectionHeading
            eyebrow="فرصت محدود"
            title="محصولات ویژه"
            description="منتخبی از محبوب‌ترین محصولات ماجوری با تخفیف‌های ویژه این هفته."
            href="/shop?discount=1"
            linkLabel="همه تخفیف‌ها"
            tone="dark"
          />
          <SpecialProducts products={specials} />
        </div>
      </section>

      <section className="container-luxe pt-20">
        <EditorialBanners banners={banners} />
      </section>

      <section className="container-luxe pt-20">
        <SectionHeading
          eyebrow="انتخاب مشتریان"
          title="پرفروش‌ترین محصولات"
          description="محصولاتی که بیشترین رضایت مشتریان ماجوری را به دست آورده‌اند."
          href="/shop?sort=popular"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <div className="mt-24 bg-cream-100 py-16 sm:py-20">
        <BrandStory />
      </div>

      <section className="container-luxe pt-20">
        <SectionHeading
          eyebrow="مجله ماجوری"
          title="از مجله بلاگ ما بخوانید"
          description="راهنماها و روایت‌هایی درباره استایل، چرم و سبک زندگی."
          href="/blog"
        />
        <BlogGrid posts={posts} />
      </section>

      <section className="mt-20 border-y border-line bg-white">
        <div className="container-luxe py-10">
          <p className="mb-8 text-center text-[11px] tracking-[0.3em] text-muted">BRANDS WE LOVE</p>
          <div className="grid grid-cols-2 items-center gap-y-8 sm:grid-cols-5">
            {['NATURAL', 'TRAVEL', 'BOSS', 'ICONIC', 'VINTAGE'].map((brand) => (
              <span
                key={brand}
                className="text-center font-display text-[17px] tracking-[0.28em] text-ink/35 transition-colors hover:text-ink/70 sm:text-[19px]"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container-luxe pt-20">
        <div className="grid items-center gap-10 bg-cream-100 px-6 py-12 sm:px-12 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="eyebrow">خبرنامه ماجوری</p>
            <h2 className="mt-3 text-[22px] font-semibold text-ink sm:text-[27px]">
              از جدیدترین کالکشن‌ها باخبر شوید
            </h2>
            <p className="mt-3 max-w-md text-[12.5px] leading-7 text-muted">
              برای دریافت اخبار، پیشنهادهای ویژه و تازه‌ترین محصولات ایمیل خود را ثبت کنید.
            </p>
          </div>
          <div className="lg:pr-10">
            <NewsletterForm />
            <p className="mt-3 text-[11px] text-muted">
              با عضویت، با{' '}
              <Link href="/about" className="underline underline-offset-4 hover:text-ink">
                قوانین حریم خصوصی
              </Link>{' '}
              موافقت می‌کنید.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
