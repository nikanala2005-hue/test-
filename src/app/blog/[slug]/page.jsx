import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import BlogCard from '@/components/BlogCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { rows } = await query('SELECT title, excerpt FROM posts WHERE slug = $1', [slug]);
  if (rows.length === 0) return { title: 'مطلب یافت نشد | حالاچین' };
  return { title: `${rows[0].title} | وبلاگ حالاچین`, description: rows[0].excerpt };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const { rows } = await query('SELECT * FROM posts WHERE slug = $1', [slug]);
  const post = rows[0];
  if (!post) notFound();

  const { rows: more } = await query(
    'SELECT slug, title, excerpt, image, date_label, category FROM posts WHERE slug <> $1 ORDER BY published_at DESC LIMIT 3',
    [slug],
  );

  const paragraphs = String(post.body).split('\n').filter(Boolean);

  return (
    <div className="shell py-6">
      <nav className="mb-5 flex items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="hover:text-brand">
          خانه
        </Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-brand">
          وبلاگ
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{post.category}</span>
      </nav>

      <article className="card overflow-hidden">
        <img src={post.image} alt={post.title} className="h-56 w-full object-cover sm:h-80" />
        <div className="p-5 sm:p-8">
          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="rounded-full bg-brand-soft px-2.5 py-1 font-bold text-brand">{post.category}</span>
            <span>{post.date_label}</span>
          </div>
          <h1 className="mt-3 text-xl font-black leading-9 text-ink sm:text-2xl">{post.title}</h1>
          <p className="mt-3 text-xs leading-7 text-muted">{post.excerpt}</p>
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-xs leading-8 text-ink/80">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      <section className="mt-8">
        <h2 className="section-title mb-4">
          <span className="h-6 w-1.5 rounded-full bg-brand" />
          مطالب مرتبط
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((item) => (
            <BlogCard key={item.slug} post={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
