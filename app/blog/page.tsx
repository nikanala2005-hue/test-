import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatFaDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "وبلاگ PaperNest",
  description: "مقالات و راهنماهای PaperNest درباره لوازم تحریر، هنر، سازمان‌دهی و ایده‌های خلاقانه.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
    include: { category: true },
  });

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "وبلاگ" }]} />
      <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">وبلاگ PaperNest</h1>
      <p className="mt-1 text-xs text-muted">ایده، راهنما و الهام برای نوشتن، طراحی و سازمان‌دهی.</p>

      {posts.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line py-12 text-center text-sm text-muted">
          هنوز مقاله‌ای منتشر نشده است.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="group overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-soft">
              <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  width={640}
                  height={400}
                  loading="lazy"
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="p-4">
                <div className="flex items-center gap-2 text-[10px] text-muted">
                  {post.category && <span className="chip bg-primary-tint text-primary">{post.category.name}</span>}
                  <span>{formatFaDate(post.publishedAt)}</span>
                  <span>• {post.readMinutes} دقیقه مطالعه</span>
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="mt-2 line-clamp-2 text-[14px] font-bold leading-7 transition group-hover:text-primary">
                    {post.title}
                  </h2>
                </Link>
                <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-6 text-muted">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
