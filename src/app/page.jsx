import Link from 'next/link';
import Hero from '@/components/Hero';
import FlashSaleSection from '@/components/FlashSaleSection';
import CategoryGrid from '@/components/CategoryGrid';
import ProductCarousel from '@/components/ProductCarousel';
import SectionHeading from '@/components/SectionHeading';
import BlogCard from '@/components/BlogCard';
import { AdidasLogo, BoltIcon, CheckIcon, HeadsetIcon, NikeLogo, ShieldIcon, TruckIcon } from '@/components/Icons';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

const WHY = [
  { icon: ShieldIcon, title: 'تضمین اصالت کالا', text: 'همه محصولات با گارانتی اصالت عرضه می‌شوند.' },
  { icon: TruckIcon, title: 'ارسال سریع و مطمئن', text: 'ارسال ۲۴ ساعته در تهران و ۲ تا ۴ روز کاری در شهرها.' },
  { icon: CheckIcon, title: 'بازگشت آسان', text: 'تا ۷ روز پس از دریافت، بدون قید و شرط مرجوع کنید.' },
  { icon: HeadsetIcon, title: 'مشاوره تخصصی', text: 'تیم پشتیبانی در انتخاب سایز و مدل کنار شماست.' },
];

const TEASERS = [
  {
    title: 'محصولات چرم طبیعی',
    text: 'کیف و کفش چرم دست‌دوز با دوخت مقاوم',
    href: '/shop?category=leather',
    image: '/images/banner-leather.jpg',
  },
  {
    title: 'کیف‌های لوکس',
    text: 'کالکشن کیف دستی و دوشی برند',
    href: '/shop?category=handbag',
    image: '/images/banner-luxury.jpg',
  },
];

export default async function HomePage() {
  const [categoriesResult, featuredResult, latestResult, discountedResult, postsResult, shoesResult] = await Promise.all([
    query('SELECT slug, name, image FROM categories ORDER BY sort ASC'),
    query('SELECT * FROM products WHERE is_active AND is_featured ORDER BY rating DESC LIMIT 8'),
    query('SELECT * FROM products WHERE is_active ORDER BY id DESC LIMIT 10'),
    query(
      "SELECT * FROM products WHERE is_active AND category_slug IN ('sneakers','sport') ORDER BY id DESC LIMIT 10",
    ),
    query('SELECT * FROM products WHERE is_active AND compare_price > price ORDER BY (compare_price - price) DESC LIMIT 10'),
    query('SELECT slug, title, excerpt, image, date_label, category FROM posts ORDER BY published_at DESC LIMIT 6'),
  ]);

  const categories = categoriesResult.rows;
  const featured = featuredResult.rows;
  const latest = latestResult.rows;
  const discounted = discountedResult.rows;
  const posts = postsResult.rows;
  const shoes = shoesResult.rows;

  return (
    <>
      <Hero categories={categories} />
      <FlashSaleSection products={featured} />

      <section className="shell mt-8">
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy to-[#132742] p-6 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold">
              <BoltIcon className="h-3 w-3" /> فقط تا پایان هفته
            </span>
            <h2 className="mt-3 text-xl font-black leading-8">تخفیف‌های باورنکردنی</h2>
            <p className="mt-3 text-xs leading-6 text-white/70">
              محبوب‌ترین کفش‌ها و کیف‌های فروشگاه را با قیمت ویژه و موجودی محدود تهیه کنید.
            </p>
            <ul className="mt-4 space-y-2.5 text-[11px] text-white/80">
              {['تا ۳۵٪ تخفیف روی برندهای معتبر', 'ارسال رایگان برای خرید بالای ۵ میلیون', 'امکان پرداخت در محل'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckIcon className="h-3.5 w-3.5 text-brand" />
                    {item}
                  </li>
                ),
              )}
            </ul>
            <Link href="/shop?sort=discount" className="btn mt-6 bg-white text-navy hover:bg-white/90">
              مشاهده تخفیف‌ها
            </Link>
          </div>

          <div className="min-w-0">
            <ProductCarousel products={discounted} itemClass="w-[186px] sm:w-[220px]" />
          </div>
        </div>
      </section>

      <section className="shell mt-8">
        <div className="overflow-hidden rounded-2xl bg-brand-soft">
          <div className="grid items-center md:grid-cols-2">
            <div className="p-6 sm:p-9">
              <span className="text-[11px] font-extrabold text-brand">کالکشن کیف</span>
              <h2 className="mt-2 text-xl font-black leading-8 text-ink sm:text-2xl">
                کیف‌های دستی و دوشی با تخفیف ویژه
              </h2>
              <p className="mt-3 max-w-sm text-xs leading-6 text-muted">
                چرم طبیعی، دوخت دستی و طراحی مینیمال؛ کالکشن جدید کیف‌های حالاچین با قیمت ویژه پاییز.
              </p>
              <Link href="/shop?category=handbag" className="btn-primary mt-5">
                مشاهده کیف‌های تخفیف خورده
              </Link>
            </div>
            <div className="relative h-52 md:h-72">
              <img
                src="/images/banner-handbag.jpg"
                alt="کیف دستی چرم"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <CategoryGrid categories={categories} />

      <section className="shell mt-8">
        <SectionHeading
          title="کفش مثل ابریشم، راحتی مثل ابر"
          subtitle="منتخب کفش‌های اسپرت و ورزشی با کفی نرم و رویه تنفس‌پذیر"
          href="/shop"
        />
        <ProductCarousel products={shoes.slice(0, 8)} />
      </section>

      <section className="shell mt-8">
        <div className="relative overflow-hidden rounded-2xl bg-navy">
          <img
            src="/images/banner-nike.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-navy via-navy/85 to-navy/40" />
          <div className="relative flex flex-col items-start gap-4 p-6 sm:p-9">
            <NikeLogo className="h-6 w-16 text-white" />
            <h2 className="text-xl font-black leading-8 text-white sm:text-2xl">کالکشن نایک؛ سبک، سریع، بی‌مرز</h2>
            <p className="max-w-md text-xs leading-6 text-white/70">
              کتانی‌های ایر مکس، ایر فورس و زوم با تکنولوژی کوشن نایک؛ برای تمرین، پیاده‌روی و استایل روزمره.
            </p>
            <Link href="/shop?search=نایک" className="btn bg-white text-navy hover:bg-white/90">
              خرید کالکشن نایک
            </Link>
          </div>
        </div>
      </section>

      <section className="shell mt-8 grid gap-4 sm:grid-cols-2">
        {TEASERS.map((teaser) => (
          <div key={teaser.title} className="relative h-40 overflow-hidden rounded-2xl sm:h-48">
            <img src={teaser.image} alt={teaser.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/45 to-black/10" />
            <div className="relative flex h-full flex-col justify-center gap-2 p-6 text-white">
              <h3 className="text-base font-extrabold sm:text-lg">{teaser.title}</h3>
              <p className="text-[11px] text-white/75">{teaser.text}</p>
              <Link href={teaser.href} className="mt-1 w-fit rounded-lg bg-white px-3.5 py-2 text-[11px] font-bold text-ink transition hover:bg-white/90">
                مشاهده همه
              </Link>
            </div>
          </div>
        ))}
      </section>

      <section className="shell mt-8">
        <div className="card grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <h2 className="section-title">
              <span className="h-6 w-1.5 rounded-full bg-brand" />
              چرا حالاچین را انتخاب کنیم؟
            </h2>
            <p className="mt-3 text-xs leading-7 text-muted">
              بیش از یک دهه تجربه در عرضه کیف و کفش اورجینال؛ از انتخاب سایز درست تا ارسال مطمئن و پشتیبانی پس از
              خرید، همه‌چیز را برای شما ساده کرده‌ایم.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {WHY.map((item) => (
                <div key={item.title} className="rounded-xl bg-soft p-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-brand shadow-sm">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <p className="mt-2.5 text-xs font-extrabold text-ink">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/contact" className="btn-primary">
                تماس با ما
              </Link>
              <Link href="/about" className="btn-ghost">
                درباره ما
              </Link>
            </div>
          </div>
          <img
            src="/images/banner-leather.jpg"
            alt="کیف چرم طبیعی"
            loading="lazy"
            className="h-56 w-full rounded-2xl object-cover lg:h-full lg:max-h-80"
          />
        </div>
      </section>

      <section className="shell mt-8">
        <div className="rounded-2xl bg-gradient-to-l from-[#a80f1c] to-brand p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <AdidasLogo className="h-6 w-9" />
              <div>
                <h2 className="text-base font-extrabold">جدیدترین مدل‌ها</h2>
                <p className="text-[10px] text-white/70">تازه رسیده‌های فروشگاه</p>
              </div>
            </div>
            <Link href="/shop?sort=newest" className="text-[11px] font-bold text-white/90 hover:text-white">
              مشاهده همه ←
            </Link>
          </div>
          <ProductCarousel products={latest} itemClass="w-[186px] sm:w-[220px]" />
        </div>
      </section>

      <section className="shell mt-8">
        <SectionHeading
          title="آخرین مطالب وبلاگ"
          subtitle="راهنمای خرید، نگهداری و استایل کیف و کفش"
          href="/blog"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
