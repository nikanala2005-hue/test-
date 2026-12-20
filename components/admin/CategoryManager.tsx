"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCategoryAction, saveCategoryAction } from "@/lib/actions/admin";
import { toFaDigits } from "@/lib/format";

type Category = {
  id: string;
  name: string;
  slug: string;
  color: string;
  image: string | null;
  description: string | null;
  sortOrder: number;
  products: number;
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(saveCategoryAction, null);
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      setOpen(false);
      setEditing(null);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-extrabold">دسته‌بندی‌ها</h1>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="btn-primary px-4 py-2 text-xs"
        >
          <Plus size={14} /> دسته جدید
        </button>
      </div>

      {state?.success && !open && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}

      {open && (
        <form action={formAction} className="space-y-3 rounded-2xl border border-line bg-white p-4">
          <p className="text-sm font-bold">{editing ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}</p>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">نام</span>
              <input name="name" defaultValue={editing?.name} required className="input" />
            </label>
            <label className="block">
              <span className="label">نشانی (انگلیسی)</span>
              <input name="slug" defaultValue={editing?.slug} required dir="ltr" className="input" placeholder="notebook" />
            </label>
            <label className="block">
              <span className="label">رنگ پس‌زمینه</span>
              <input name="color" type="color" defaultValue={editing?.color ?? "#F3EBFB"} className="input h-10 p-1" />
            </label>
            <label className="block">
              <span className="label">ترتیب نمایش</span>
              <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
            </label>
          </div>
          <label className="block">
            <span className="label">تصویر (نشانی)</span>
            <input name="image" defaultValue={editing?.image ?? ""} dir="ltr" className="input" placeholder="/images/products/notebooks.jpg" />
          </label>
          <label className="block">
            <span className="label">توضیح کوتاه</span>
            <input name="description" defaultValue={editing?.description ?? ""} className="input" />
          </label>
          {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="btn-primary flex-1 py-2.5 text-xs">
              {pending && <Loader2 size={14} className="animate-spin" />} ذخیره
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-4 py-2.5 text-xs">
              انصراف
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-[12px]">
          <thead className="bg-cream/70 text-[11px] text-muted">
            <tr>
              <th className="px-3 py-2.5 text-right font-medium">دسته</th>
              <th className="px-3 py-2.5 text-right font-medium">نشانی</th>
              <th className="px-3 py-2.5 text-right font-medium">محصولات</th>
              <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {c.slug}
                </td>
                <td className="px-3 py-2.5">{toFaDigits(c.products)}</td>
                <td className="px-3 py-2.5">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setEditing(c);
                        setOpen(true);
                      }}
                      className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                      aria-label="ویرایش"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          const res = await deleteCategoryAction(c.id);
                          if (res.ok) {
                            toast.success("دسته حذف شد.");
                            router.refresh();
                          } else toast.error(res.error);
                        })
                      }
                      disabled={busy}
                      className="rounded-lg border border-line p-1.5 text-primary"
                      aria-label="حذف"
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
    </div>
  );
}
