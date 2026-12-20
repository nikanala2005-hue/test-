"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBlogPostAction, saveBlogPostAction } from "@/lib/actions/admin";
import { formatFaDate } from "@/lib/format";

type BlogCategoryOption = {
  id: string;
  name: string;
};

type BlogPostInitial = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  categoryId: string | null;
  isPublished: boolean;
};

type BlogPostRow = {
  id: string;
  title: string;
  categoryName: string | null;
  isPublished: boolean;
  publishedAt: Date | string;
};

export function BlogPostForm({
  initial,
  categories,
}: {
  initial?: BlogPostInitial;
  categories: BlogCategoryOption[];
}) {
  const [state, formAction, pending] = useActionState(saveBlogPostAction, null);
  const [image, setImage] = useState(initial?.image ?? "");
  const [formKey, setFormKey] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      if (!initial) {
        setImage("");
        setFormKey((k) => k + 1);
      }
      router.refresh();
    }
  }, [state, router, initial]);

  return (
    <form action={formAction} key={formKey} className="space-y-3 rounded-2xl border border-line bg-cream/30 p-4">
      <p className="text-[13px] font-bold">{initial ? "ویرایش مقاله" : "مقاله جدید"}</p>
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label text-[13px]">عنوان</span>
          <input name="title" defaultValue={initial?.title ?? ""} required className="input" />
        </label>
        <label className="block">
          <span className="label text-[13px]">نشانی (انگلیسی)</span>
          <input
            name="slug"
            defaultValue={initial?.slug ?? ""}
            required
            dir="ltr"
            className="input"
            placeholder="best-notebooks"
          />
        </label>
        <label className="block">
          <span className="label text-[13px]">دسته‌بندی وبلاگ</span>
          <select name="categoryId" defaultValue={initial?.categoryId ?? ""} className="input">
            <option value="">بدون دسته</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label text-[13px]">تصویر (نشانی)</span>
          <input
            name="image"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            dir="ltr"
            className="input"
            placeholder="/images/blog/post.jpg"
          />
        </label>
      </div>
      <label className="block">
        <span className="label text-[13px]">چکیده</span>
        <input name="excerpt" defaultValue={initial?.excerpt ?? ""} className="input" />
      </label>
      <label className="block">
        <span className="label text-[13px]">متن مقاله</span>
        <textarea name="content" rows={10} defaultValue={initial?.content ?? ""} required className="input" />
      </label>
      {image && (
        <img src={image} alt="پیش‌نمایش مقاله" className="h-32 w-full rounded-xl border border-line object-cover" />
      )}
      <label className="flex items-center gap-2">
        <input
          name="isPublished"
          type="checkbox"
          defaultChecked={initial?.isPublished ?? true}
          className="h-4 w-4 accent-[#713ba7]"
        />
        <span className="text-[12px] text-ink">انتشار در وبلاگ</span>
      </label>
      {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
      {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
      <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
        {pending && <Loader2 size={14} className="animate-spin" />} ذخیره مقاله
      </button>
    </form>
  );
}

export function BlogPostsTable({ posts }: { posts: BlogPostRow[] }) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="space-y-3">
      {posts.length === 0 ? (
        <p className="text-[11px] text-muted">هنوز مقاله‌ای ثبت نشده است.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-[12px]">
            <thead className="bg-cream/70 text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">عنوان</th>
                <th className="px-3 py-2.5 text-right font-medium">دسته</th>
                <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
                <th className="px-3 py-2.5 text-right font-medium">تاریخ انتشار</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2.5 font-bold">{p.title}</td>
                  <td className="px-3 py-2.5 text-muted">{p.categoryName ?? "—"}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`chip text-[9px] ${
                        p.isPublished ? "bg-primary-tint text-primary" : "bg-cream text-muted"
                      }`}
                    >
                      {p.isPublished ? "منتشرشده" : "پیش‌نویس"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted">{formatFaDate(p.publishedAt)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1.5">
                      <Link
                        href={`/admin/blog/${p.id}`}
                        className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                        aria-label="ویرایش مقاله"
                      >
                        <Pencil size={13} />
                      </Link>
                      <button
                        onClick={() =>
                          startTransition(async () => {
                            const res = await deleteBlogPostAction(p.id);
                            if (res.ok) {
                              toast.success("مقاله حذف شد.");
                              router.refresh();
                            } else toast.error("حذف مقاله انجام نشد.");
                          })
                        }
                        disabled={busy}
                        className="rounded-lg border border-line p-1.5 text-primary"
                        aria-label="حذف مقاله"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}