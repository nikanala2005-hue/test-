import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { formatDate, toFa } from '@/lib/format';

export type BlogCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  readMinutes: number;
  publishedAt: Date | string;
  category: { name: string };
};

export function BlogGrid({ posts }: { posts: BlogCard[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <article key={post.id} className="group">
          <Link href={`/blog/${post.slug}`} className="block overflow-hidden bg-cream-100">
            <div className="aspect-[4/3] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image}
                alt={post.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.05]"
              />
            </div>
          </Link>
          <div className="pt-4">
            <div className="flex items-center gap-3 text-[11px] text-muted">
              <span className="text-ink-700">{post.category.name}</span>
              <span className="h-3 w-px bg-line" />
              <span>{formatDate(post.publishedAt)}</span>
              <span className="h-3 w-px bg-line" />
              <span>{toFa(post.readMinutes)} دقیقه مطالعه</span>
            </div>
            <h3 className="mt-2.5 text-[15px] font-medium leading-7 text-ink">
              <Link href={`/blog/${post.slug}`} className="transition-opacity hover:opacity-70">
                {post.title}
              </Link>
            </h3>
            <p className="mt-2 line-clamp-2 text-[12.5px] leading-7 text-muted">{post.excerpt}</p>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] text-ink transition-colors hover:text-muted"
            >
              ادامه مطلب
              <ArrowLeft size={13} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
