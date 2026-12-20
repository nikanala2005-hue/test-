import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatFaDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "مقاله یافت نشد" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, images: [post.image] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug }, include: { category: true } });
  if (!post || !post.isPublished) notFound();

  const related = await prisma.blogPost.findMany({
    where: { isPublished: true, id: { not: post.id } },
    orderBy: { publishedAt: "desc" },
    take: 2,
  });

  const paragraphs = post.content.split(/\n+/).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: [post.image],
    datePublished: post.publishedAt.toISOString(),
    author: { "@type": "Organization", name: post.author },
  };

  return (
    <div className="container-page py-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ label: "وبلاگ", href: "/blog" }, { label: post.title }]} />

      <article className="mx-auto mt-4 max-w-3xl">
        <div className="flex items-center gap-2 text-[11px] text-muted">
          {post.category && <span className="chip bg-primary-tint text-primary">{post.category.name}</span>}
          <span>{formatFaDate(post.publishedAt)}</span>
          <span>• {post.readMinutes} دقیقه مطالعه</span>
          <span>• {post.author}</span>
        </div>
        <h1 className="mt-3 text-xl font-extrabold leading-9 text-ink md:text-2xl">{post.title}</h1>
        <img
          src={post.image}
          alt={post.title}
          width={1200}
          height={700}
          className="mt-4 h-[260px] w-full rounded-2xl object-cover md:h-[360px]"
        />
        <div className="mt-5 space-y-4 text-[13.5px] leading-8 text-ink/85">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <div className="mx-auto mt-10 max-w-3xl">
          <h2 className="mb-3 text-sm font-bold">مطالب مرتبط</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="flex gap-3 rounded-2xl border border-line p-2 transition hover:border-primary/30">
                <img src={r.image} alt={r.title} width={100} height={100} className="h-20 w-20 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[12px] font-semibold">{r.title}</p>
                  <p className="mt-1 text-[10px] text-muted">{formatFaDate(r.publishedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
