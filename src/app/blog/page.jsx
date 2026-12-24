import { query } from '@/lib/db';
import BlogCard from '@/components/BlogCard';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'وبلاگ | حالاچین' };

export default async function BlogPage() {
  const { rows: posts } = await query(
    'SELECT slug, title, excerpt, image, date_label, category FROM posts ORDER BY published_at DESC',
  );

  return (
    <div className="shell py-6">
      <div className="mb-6">
        <h1 className="text-xl font-black text-ink sm:text-2xl">وبلاگ حالاچین</h1>
        <p className="mt-1.5 text-xs text-muted">راهنمای خرید، نگهداری و استایل کیف و کفش</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
