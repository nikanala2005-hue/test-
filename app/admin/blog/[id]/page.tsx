import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BlogPostForm } from "@/components/admin/BlogForms";

export const metadata: Metadata = { title: "ویرایش مقاله", robots: { index: false } };

export default async function AdminBlogPostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, blogCategories] = await Promise.all([
    prisma.blogPost.findUnique({ where: { id } }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!post) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-base font-extrabold">ویرایش مقاله</h1>
      <section className="rounded-2xl border border-line bg-white p-4">
        <BlogPostForm
          initial={{
            id: post.id,
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            content: post.content,
            image: post.image,
            categoryId: post.categoryId,
            isPublished: post.isPublished,
          }}
          categories={blogCategories.map((c) => ({ id: c.id, name: c.name }))}
        />
      </section>
    </div>
  );
}