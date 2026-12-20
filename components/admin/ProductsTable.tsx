"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteProductAction, toggleProductActiveAction } from "@/lib/actions/admin";
import { formatToman, toFaDigits } from "@/lib/format";

export type AdminProductRow = {
  id: string;
  name: string;
  image: string | null;
  sku: string;
  category: string | null;
  price: number;
  stock: number;
  isActive: boolean;
};

export function ProductsTable({ products }: { products: AdminProductRow[] }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [deleting, setDeleting] = useState<string | null>(null);

  function handleDelete(id: string) {
    startTransition(async () => {
      setDeleting(id);
      const res = await deleteProductAction(id);
      setDeleting(null);
      if (res.ok) {
        toast.success("محصول حذف شد.");
        router.refresh();
      }
    });
  }

  function handleToggle(id: string) {
    startTransition(async () => {
      const res = await toggleProductActiveAction(id);
      if (res.ok) {
        toast.success(res.isActive ? "محصول فعال شد." : "محصول غیرفعال شد.");
        router.refresh();
      } else toast.error("تغییر وضعیت انجام نشد.");
    });
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-[12px]">
          <thead className="bg-cream/70 text-[11px] text-muted">
            <tr>
              <th className="px-3 py-2.5 text-right font-medium">محصول</th>
              <th className="px-3 py-2.5 text-right font-medium">کد کالا</th>
              <th className="px-3 py-2.5 text-right font-medium">دسته</th>
              <th className="px-3 py-2.5 text-right font-medium">قیمت</th>
              <th className="px-3 py-2.5 text-right font-medium">موجودی</th>
              <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-2">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt={p.name} className="h-8 w-8 rounded-lg border border-line object-cover" />
                    ) : (
                      <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-cream text-[9px] text-muted">
                        بدون عکس
                      </span>
                    )}
                    <Link href={`/admin/products/${p.id}`} className="max-w-[220px] truncate hover:text-primary">
                      {p.name}
                    </Link>
                  </span>
                </td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {p.sku}
                </td>
                <td className="px-3 py-2.5 text-muted">{p.category ?? "—"}</td>
                <td className="px-3 py-2.5 font-bold text-primary">{formatToman(p.price)}</td>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-1.5">
                    {toFaDigits(p.stock)}
                    {p.stock <= 5 && <span className="chip bg-pink-soft text-[9px] text-primary">کم‌موجود</span>}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <button
                    onClick={() => handleToggle(p.id)}
                    disabled={busy}
                    className={`chip text-[9px] ${p.isActive ? "bg-primary-tint text-primary" : "bg-cream text-muted"}`}
                  >
                    {p.isActive ? "فعال" : "غیرفعال"}
                  </button>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex gap-1.5">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                      aria-label="ویرایش"
                    >
                      <Pencil size={13} />
                    </Link>
                    <button
                      onClick={() => handleToggle(p.id)}
                      disabled={busy}
                      className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                      aria-label={p.isActive ? "غیرفعال کردن" : "فعال کردن"}
                    >
                      {p.isActive ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      disabled={busy || deleting === p.id}
                      className="rounded-lg border border-line p-1.5 text-primary"
                      aria-label="حذف"
                    >
                      {deleting === p.id ? <span className="text-[9px]">...</span> : <Trash2 size={13} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-[11px] text-muted">
                  محصولی یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
  );
}