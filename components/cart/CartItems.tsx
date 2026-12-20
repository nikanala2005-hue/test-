"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { removeCartItemAction, updateCartItemAction, clearCartAction } from "@/lib/actions/cart";
import { formatToman, priceLabel, toFaDigits } from "@/lib/format";
import type { CartLine } from "@/lib/types";

export function CartItems({ items }: { items: CartLine[] }) {
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const update = (id: string, quantity: number) => {
    setBusyId(id);
    startTransition(async () => {
      const res = await updateCartItemAction(id, quantity);
      setBusyId(null);
      if (res.ok) router.refresh();
      else toast.error(res.error);
    });
  };

  const remove = (id: string) => {
    setBusyId(id);
    startTransition(async () => {
      const res = await removeCartItemAction(id);
      setBusyId(null);
      if (res.ok) {
        toast.success("محصول از سبد خرید حذف شد.");
        router.refresh();
      } else toast.error(res.error);
    });
  };

  const clear = () => {
    startTransition(async () => {
      const res = await clearCartAction();
      if (res.ok) {
        toast.success("سبد خرید خالی شد.");
        router.refresh();
      }
    });
  };

  return (
    <div className="rounded-2xl border border-line">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-sm font-bold">محصولات سبد خرید</h2>
        <button onClick={clear} disabled={pending} className="text-[11px] text-muted underline transition hover:text-primary">
          حذف همه
        </button>
      </div>

      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 p-4">
            <Link href={`/products/${item.slug}`} className="shrink-0">
              <img src={item.image} alt={item.name} width={96} height={96} className="h-24 w-24 rounded-xl object-cover" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/products/${item.slug}`} className="line-clamp-2 text-[13px] font-semibold hover:text-primary">
                  {item.name}
                </Link>
                <button
                  onClick={() => remove(item.id)}
                  aria-label="حذف محصول"
                  className="rounded-full p-1.5 text-muted transition hover:bg-pink-soft hover:text-primary"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {item.variant && <p className="mt-0.5 text-[11px] text-muted">مدل: {item.variant}</p>}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-1 rounded-full border border-line px-1 py-0.5">
                  <button
                    onClick={() => update(item.id, item.quantity - 1)}
                    disabled={pending && busyId === item.id}
                    aria-label="کاهش تعداد"
                    className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-cream disabled:opacity-40"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-7 text-center text-sm font-bold">{toFaDigits(item.quantity)}</span>
                  <button
                    onClick={() => update(item.id, item.quantity + 1)}
                    disabled={(pending && busyId === item.id) || item.quantity >= item.stock}
                    aria-label="افزایش تعداد"
                    className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-cream disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="text-left">
                  <p className="text-[13px] font-extrabold text-primary">{priceLabel(item.lineTotal)}</p>
                  {item.quantity > 1 && (
                    <p className="text-[10px] text-muted">واحد: {formatToman(item.unitPrice)} تومان</p>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2 border-t border-line bg-cream/50 px-4 py-3 text-[11px] text-muted">
        <Truck size={14} className="text-primary" />
        ارسال رایگان برای سفارش‌های بالای ۱٬۰۰۰٬۰۰۰ تومان (پست پیشتاز)
      </div>
    </div>
  );
}
