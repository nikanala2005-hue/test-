import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, Share2 } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { Breadcrumbs } from '@/components/layout/Header';
import { BlogGrid } from '@/components/home/BlogGrid';
import { ArticleBody } from '@/components/blog/ArticleBody';
import { formatDate, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug }, include: { category: true } });

  if (!post) {
    return { title: 'مقاله یافت نشد' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      siteName: 'MAJORI',
      locale: 'fa_IR',
      publishedTime: post.publishedAt.toISOString(),
      images: [{ url: post.image, alt: post.title }],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { categoryId: post.categoryId, id: { not: post.id } },
    include: { category: true },
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  const url = `https://majori.ir/blog/${post.slug}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(post.title);

  const shareLinks = [
    { label: 'تلگرام', href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}` },
    { label: 'واتس‌اپ', href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
    { label: 'ایکس', href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}` },
    { label: 'ایمیل', href: `mailto:?subject=${encodedTitle}&body=${encodedUrl}` },
  ];

  return (
    <div className="container-luxe">
      <div className="border-b border-line py-5">
        <Breadcrumbs items={[{ label: 'مجله مد و استایل', href: '/blog' }, { label: post.title }]} />
      </div>

      <article>
        <header className="mx-auto max-w-3xl pt-12 text-center sm:pt-16">
          <Link
            href={`/blog?category=${post.category.slug}`}
            className="text-[11px] tracking-[0.22em] text-muted transition-colors hover:text-ink"
          >
            {post.category.name}
          </Link>
          <h1 className="mt-4 text-[24px] font-semibold leading-[1.6] text-ink sm:text-[32px]">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-muted">
            <span>{formatDate(post.publishedAt)}</span>
            <span className="h-3 w-px bg-line" />
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} strokeWidth={1.5} />
              {toFa(post.readMinutes)} دقیقه مطالعه
            </span>
          </div>
        </header>

        <div className="mx-auto mt-10 max-w-5xl overflow-hidden bg-cream-100">
          <div className="aspect-[16/9] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <p className="border-r-2 border-ink-900 pr-5 text-[13.5px] leading-8 text-ink/70">{post.excerpt}</p>
          <div className="mt-10">
            <ArticleBody body={post.body} />
          </div>

          <div className="mt-14 flex flex-col gap-4 border-y border-line py-6 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-muted">
              <Share2 size={14} strokeWidth={1.5} />
              این مقاله را به اشتراک بگذارید
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {shareLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-line px-3.5 py-1.5 text-[11.5px] text-ink transition-colors hover:border-ink hover:bg-cream-100"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pb-4">
            <Link href="/blog" className="group inline-flex items-center gap-2 text-[12px] text-ink hover:text-muted">
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              بازگشت به مجله
            </Link>
            <Link href={`/blog?category=${post.category.slug}`} className="group inline-flex items-center gap-2 text-[12px] text-ink hover:text-muted">
              همه مقالات {post.category.name}
              <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-line pt-12 pb-24">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">ادامه مطالعه</p>
              <h2 className="mt-2 text-[20px] font-semibold text-ink sm:text-[24px]">مقالات مرتبط</h2>
            </div>
            <Link href="/blog" className="text-[12px] text-ink hover:text-muted">
              همه مقالات
            </Link>
          </div>
          <BlogGrid posts={related} />
        </section>
      ) : (
        <div className="pb-24" />
      )}
    </div>
  );
}
