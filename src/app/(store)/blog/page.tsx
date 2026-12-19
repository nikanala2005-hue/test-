import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { Breadcrumbs } from '@/components/layout/Header';
import { BlogGrid } from '@/components/home/BlogGrid';
import { formatDate, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'مجله مد و استایل',
  description:
    'مجله ماجوری؛ راهنماهای استایل، مراقبت از چرم و روایت‌های دست‌سازها. بخوانید تا انتخاب بهتری داشته باشید.',
};

function CategoryChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`shrink-0 border px-4 py-2 text-[12px] transition-colors duration-300 ease-luxe ${
        active
          ? 'border-ink-900 bg-ink-900 text-cream-100'
          : 'border-line bg-white text-ink hover:border-ink hover:bg-cream-100'
      }`}
    >
      {label}
    </Link>
  );
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category) ? params.category[0] : params.category;
  const activeCategory = rawCategory?.trim() || null;

  const [categories, posts] = await Promise.all([
    prisma.blogCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.blogPost.findMany({
      where: activeCategory ? { category: { slug: activeCategory } } : undefined,
      include: { category: true },
      orderBy: { publishedAt: 'desc' },
    }),
  ]);

  const featured = posts.length > 0 ? posts[0] : null;
  const rest = posts.length > 1 ? posts.slice(1) : [];
  const activeName = activeCategory
    ? categories.find((category) => category.slug === activeCategory)?.name || null
    : null;

  return (
    <div className="container-luxe">
      <div className="border-b border-line py-5">
        <Breadcrumbs items={[{ label: 'مجله مد و استایل' }]} />
      </div>

      <header className="pt-12 sm:pt-16">
        <p className="eyebrow">JOURNAL</p>
        <h1 className="mt-4 max-w-2xl text-[26px] font-semibold leading-[1.55] text-ink sm:text-[36px]">
          از مجله بلاگ ما بخوانید
        </h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-muted">
          راهنماها و روایت‌هایی درباره استایل، چرم طبیعی و سبک زندگی؛ نوشته‌شده برای انتخاب آگاهانه‌تر و ماندگارتر.
        </p>
      </header>

      <div className="no-scrollbar mt-9 flex items-center gap-2 overflow-x-auto border-b border-line pb-6">
        <CategoryChip href="/blog" label="همه مقالات" active={!activeCategory} />
        {categories.map((category) => (
          <CategoryChip
            key={category.id}
            href={`/blog?category=${category.slug}`}
            label={category.name}
            active={activeCategory === category.slug}
          />
        ))}
      </div>

      {activeName ? (
        <p className="mt-6 text-[12px] text-muted">
          {toFa(posts.length)} مقاله در دسته «<span className="text-ink">{activeName}</span>»
        </p>
      ) : null}

      {!featured ? (
        <div className="mt-14 mb-24 border border-line bg-cream-50 px-6 py-16 text-center sm:px-12">
          <p className="eyebrow">JOURNAL</p>
          <h2 className="mt-4 text-[19px] font-semibold text-ink sm:text-[23px]">هنوز مقاله‌ای منتشر نشده است</h2>
          <p className="mx-auto mt-3 max-w-md text-[12.5px] leading-7 text-muted">
            به‌زودی راهنماها و روایت‌های تازه‌ای از کارگاه ماجوری در همین صفحه منتشر می‌شود. تا آن زمان می‌توانید
            کالکشن‌های ما را ببینید.
          </p>
          <Link href="/shop" className="btn-outline group mt-8">
            مشاهده فروشگاه
            <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        </div>
      ) : (
        <>
          <article className="mt-10 grid items-center gap-8 border-b border-line pb-12 lg:grid-cols-2 lg:gap-14">
            <Link
              href={`/blog/${featured.slug}`}
              className="group block overflow-hidden bg-cream-100"
              aria-label={featured.title}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.05]"
                />
              </div>
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
                <span className="bg-ink-900 px-2.5 py-1 text-[10px] tracking-[0.16em] text-cream-100">مقاله ویژه</span>
                <span className="text-ink-700">{featured.category.name}</span>
                <span className="h-3 w-px bg-line" />
                <span>{formatDate(featured.publishedAt)}</span>
                <span className="h-3 w-px bg-line" />
                <span>{toFa(featured.readMinutes)} دقیقه مطالعه</span>
              </div>

              <h2 className="mt-5 text-[21px] font-semibold leading-[1.65] text-ink sm:text-[27px]">
                <Link href={`/blog/${featured.slug}`} className="transition-opacity hover:opacity-70">
                  {featured.title}
                </Link>
              </h2>

              <p className="mt-3 max-w-xl text-[13px] leading-8 text-muted">{featured.excerpt}</p>

              <Link href={`/blog/${featured.slug}`} className="btn-outline group mt-8">
                مطالعه مقاله
                <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
              </Link>
            </div>
          </article>

          {rest.length > 0 ? (
            <section className="mt-14 pb-24">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">آرشیو</p>
                  <h2 className="mt-2 text-[20px] font-semibold text-ink sm:text-[24px]">تازه‌ترین مقالات</h2>
                </div>
                <span className="text-[11px] text-muted">{toFa(posts.length)} مقاله</span>
              </div>
              <BlogGrid posts={rest} />
            </section>
          ) : (
            <div className="pb-24" />
          )}
        </>
      )}
    </div>
  );
}
