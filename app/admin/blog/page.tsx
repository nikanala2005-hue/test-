import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BlogPostForm, BlogPostsTable } from "@/components/admin/BlogForms";

export const metadata: Metadata = { title: "مدیریت وبلاگ", robots: { index: false } };

export default async function AdminBlogPage() {
  const [posts, blogCategories] = await Promise.all([
    prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" }, include: { category: true } }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-base font-extrabold">مدیریت وبلاگ</h1>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">مقاله جدید</h2>
        <BlogPostForm categories={blogCategories.map((c) => ({ id: c.id, name: c.name }))} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">فهرست مقاله‌ها</h2>
        <BlogPostsTable
          posts={posts.map((p) => ({
            id: p.id,
            title: p.title,
            categoryName: p.category?.name ?? null,
            isPublished: p.isPublished,
            publishedAt: p.publishedAt,
          }))}
        />
      </section>
    </div>
  );
}