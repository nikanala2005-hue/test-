import { prisma } from '@/lib/prisma';
import { ContentManager } from '@/components/admin/ContentManager';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const [slides, banners, posts, blogCategories] = await Promise.all([
    prisma.heroSlide.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.blogPost.findMany({ include: { category: true }, orderBy: { publishedAt: 'desc' } }),
    prisma.blogCategory.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">بازاریابی</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">مدیریت محتوا</h1>
      <p className="mt-1.5 text-[12px] text-muted">
        اسلایدهای صفحه اصلی، بنرهای تبلیغاتی و مقالات مجله را از اینجا مدیریت کنید.
      </p>
      <ContentManager slides={slides} banners={banners} posts={posts} blogCategories={blogCategories} />
    </div>
  );
}