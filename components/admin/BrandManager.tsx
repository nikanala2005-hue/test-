"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBrandAction, saveBrandAction } from "@/lib/actions/admin";
import { toFaDigits } from "@/lib/format";

type Brand = { id: string; name: string; slug: string; description: string | null; logo: string | null; products: number };

export function BrandManager({ brands }: { brands: Brand[] }) {
  const [editing, setEditing] = useState<Brand | null>(null);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(saveBrandAction, null);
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
        <h1 className="text-base font-extrabold">برندها</h1>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="btn-primary px-4 py-2 text-xs"
        >
          <Plus size={14} /> برند جدید
        </button>
      </div>

      {state?.success && !open && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}

      {open && (
        <form action={formAction} className="space-y-3 rounded-2xl border border-line bg-white p-4">
          <p className="text-sm font-bold">{editing ? "ویرایش برند" : "برند جدید"}</p>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">نام برند</span>
              <input name="name" defaultValue={editing?.name} required className="input" />
            </label>
            <label className="block">
              <span className="label">نشانی (انگلیسی)</span>
              <input name="slug" defaultValue={editing?.slug} required dir="ltr" className="input" placeholder="kokuyo" />
            </label>
          </div>
          <label className="block">
            <span className="label">نشانی لوگو (اختیاری)</span>
            <input name="logo" defaultValue={editing?.logo ?? ""} dir="ltr" className="input" />
          </label>
          <label className="block">
            <span className="label">توضیح</span>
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
              <th className="px-3 py-2.5 text-right font-medium">برند</th>
              <th className="px-3 py-2.5 text-right font-medium">نشانی</th>
              <th className="px-3 py-2.5 text-right font-medium">محصولات</th>
              <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {brands.map((b) => (
              <tr key={b.id}>
                <td className="px-3 py-2.5 font-medium">{b.name}</td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {b.slug}
                </td>
                <td className="px-3 py-2.5">{toFaDigits(b.products)}</td>
                <td className="px-3 py-2.5">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setEditing(b);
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
                          await deleteBrandAction(b.id);
                          toast.success("برند حذف شد.");
                          router.refresh();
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
