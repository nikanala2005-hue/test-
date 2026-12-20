"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { removeCartItemAction, updateCartItemAction } from "@/lib/actions/cart";
import { formatToman, priceLabel, toFaDigits } from "@/lib/format";

export function CartDrawer() {
  const { cart, setCart, open, setOpen } = useCart();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const update = (itemId: string, quantity: number) => {
    setBusyId(itemId);
    startTransition(async () => {
      const res = await updateCartItemAction(itemId, quantity);
      setBusyId(null);
      if (res.ok) setCart(res.cart);
      else toast.error(res.error);
    });
  };

  const remove = (itemId: string) => {
    setBusyId(itemId);
    startTransition(async () => {
      const res = await removeCartItemAction(itemId);
      setBusyId(null);
      if (res.ok) {
        setCart(res.cart);
        toast.success("محصول از سبد خرید حذف شد.");
      } else toast.error(res.error);
    });
  };

  return (
    <div
      className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-navy/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-label="سبد خرید"
        className={`absolute inset-y-0 left-0 flex w-full max-w-[400px] flex-col bg-white shadow-lift transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <ShoppingBag size={18} className="text-primary" />
            سبد خرید
            {cart.count > 0 && <span className="chip bg-primary-tint text-primary">{toFaDigits(cart.count)} کالا</span>}
          </h2>
          <button onClick={() => setOpen(false)} aria-label="بستن سبد خرید" className="rounded-full p-1.5 text-muted hover:bg-cream">
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-tint text-primary">
                <ShoppingBag size={26} />
              </span>
              <p className="font-semibold">سبد خرید شما خالی است</p>
              <p className="text-sm text-muted">از میان محصولات رنگارنگ PaperNest انتخاب کنید.</p>
              <Link href="/products" onClick={() => setOpen(false)} className="btn-primary mt-2 px-5 py-2 text-sm">
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-2xl border border-line p-3">
                  <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={80}
                      height={80}
                      loading="lazy"
                      className="h-20 w-20 rounded-xl object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="line-clamp-2 text-sm font-semibold hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    {item.variant && <p className="mt-0.5 text-xs text-muted">{item.variant}</p>}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 rounded-full border border-line px-1 py-0.5">
                        <button
                          onClick={() => update(item.id, item.quantity - 1)}
                          disabled={pending && busyId === item.id}
                          aria-label="کاهش تعداد"
                          className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-cream disabled:opacity-40"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{toFaDigits(item.quantity)}</span>
                        <button
                          onClick={() => update(item.id, item.quantity + 1)}
                          disabled={(pending && busyId === item.id) || item.quantity >= item.stock}
                          aria-label="افزایش تعداد"
                          className="grid h-6 w-6 place-items-center rounded-full text-muted hover:bg-cream disabled:opacity-40"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-primary">{priceLabel(item.lineTotal)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => remove(item.id)}
                    aria-label="حذف از سبد"
                    className="self-start rounded-full p-1 text-muted transition hover:bg-pink-soft hover:text-primary"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 && (
          <footer className="border-t border-line px-5 py-4">
            <div className="mb-1 flex items-center justify-between text-sm text-muted">
              <span>جمع سبد خرید</span>
              <span className="font-semibold text-ink">{priceLabel(cart.subtotal)}</span>
            </div>
            {cart.savings > 0 && (
              <div className="mb-3 flex items-center justify-between text-xs text-turquoise">
                <span>سود شما از خرید</span>
                <span>{formatToman(cart.savings)} تومان</span>
              </div>
            )}
            <div className="flex gap-2">
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="btn-outline flex-1 py-2.5 text-sm"
              >
                سبد خرید
              </Link>
              <button
                onClick={() => {
                  setOpen(false);
                  router.push("/checkout");
                }}
                className="btn-primary flex-1 py-2.5 text-sm"
              >
                تسویه حساب
              </button>
            </div>
            <p className="mt-3 text-center text-[11px] text-muted">ارسال رایگان برای خرید بالای ۱٬۰۰۰٬۰۰۰ تومان</p>
          </footer>
        )}
      </aside>
    </div>
  );
}
