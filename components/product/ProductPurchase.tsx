"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Minus, Plus, ShieldCheck, ShoppingBag, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { addToCartAction } from "@/lib/actions/cart";
import { useCart } from "@/components/cart/CartProvider";
import { WishlistButton } from "@/components/product/WishlistButton";
import { discountPercent, formatToman, toFaDigits } from "@/lib/format";

type Variant = { id: string; group: string; value: string; priceDelta: number; stock: number };

export function ProductPurchase({
  productId,
  basePrice,
  compareAtPrice,
  stock,
  variants,
  wishlisted,
  shippingNote,
  returnPolicy,
}: {
  productId: string;
  basePrice: number;
  compareAtPrice: number | null;
  stock: number;
  variants: Variant[];
  wishlisted: boolean;
  shippingNote: string | null;
  returnPolicy: string | null;
}) {
  const [selected, setSelected] = useState<Variant | null>(variants[0] ?? null);
  const [qty, setQty] = useState(1);
  const [pending, startTransition] = useTransition();
  const { setCart, setOpen } = useCart();
  const router = useRouter();

  const price = basePrice + (selected?.priceDelta ?? 0);
  const compare = compareAtPrice ? compareAtPrice + (selected?.priceDelta ?? 0) : null;
  const discount = discountPercent(price, compare);
  const maxQty = Math.max(1, Math.min(selected?.stock || stock, 10));
  const soldOut = (selected?.stock ?? stock) <= 0;

  const groups = useMemo(() => {
    const map = new Map<string, Variant[]>();
    variants.forEach((v) => {
      map.set(v.group, [...(map.get(v.group) ?? []), v]);
    });
    return Array.from(map.entries());
  }, [variants]);

  const add = (goToCheckout = false) => {
    startTransition(async () => {
      const res = await addToCartAction({ productId, variant: selected?.value ?? null, quantity: qty });
      if (res.ok) {
        setCart(res.cart);
        if (goToCheckout) {
          router.push("/checkout");
        } else {
          setOpen(true);
          toast.success("محصول به سبد خرید اضافه شد.");
        }
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-2xl font-extrabold text-primary">{formatToman(price)}</span>
        <span className="text-xs text-muted">تومان</span>
        {compare && compare > price && (
          <>
            <span className="text-sm text-muted line-through">{formatToman(compare)}</span>
            <span className="chip bg-pink-soft text-primary">{toFaDigits(discount)}٪ تخفیف</span>
          </>
        )}
      </div>

      <p className={`mt-2 text-xs font-semibold ${soldOut ? "text-red-600" : "text-turquoise"}`}>
        {soldOut ? "این محصول فعلاً ناموجود است" : `موجود در انبار — ${toFaDigits(stock)} عدد`}
      </p>

      {groups.map(([group, options]) => (
        <div key={group} className="mt-4">
          <p className="mb-2 text-[13px] font-bold text-ink">{group}</p>
          <div className="flex flex-wrap gap-2">
            {options.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelected(v)}
                disabled={v.stock <= 0}
                aria-pressed={selected?.id === v.id}
                className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs transition disabled:opacity-40 ${
                  selected?.id === v.id
                    ? "border-primary bg-primary-tint font-semibold text-primary"
                    : "border-line text-ink hover:border-primary/40"
                }`}
              >
                {selected?.id === v.id && <Check size={12} />}
                {v.value}
                {v.priceDelta > 0 && <span className="text-[10px] text-muted">+{formatToman(v.priceDelta)}</span>}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-full border border-line px-1.5 py-1">
          <button
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={qty >= maxQty}
            aria-label="افزایش تعداد"
            className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-cream disabled:opacity-40"
          >
            <Plus size={15} />
          </button>
          <span className="w-8 text-center text-sm font-bold">{toFaDigits(qty)}</span>
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="کاهش تعداد"
            className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-cream disabled:opacity-40"
          >
            <Minus size={15} />
          </button>
        </div>

        <button onClick={() => add(false)} disabled={soldOut || pending} className="btn-primary flex-1 px-5 py-3 text-sm sm:flex-none">
          {pending ? <Loader2 size={17} className="animate-spin" /> : <ShoppingBag size={17} />}
          {soldOut ? "ناموجود" : "افزودن به سبد خرید"}
        </button>

        <button onClick={() => add(true)} disabled={soldOut || pending} className="btn-outline flex-1 px-5 py-3 text-sm sm:flex-none">
          <Zap size={16} /> خرید سریع
        </button>

        <WishlistButton productId={productId} active={wishlisted} withLabel className="h-11" />
      </div>

      <div className="mt-5 space-y-2 rounded-2xl bg-cream/70 p-3 text-[11px] text-muted">
        <p className="flex items-center gap-2">
          <Truck size={14} className="text-primary" /> {shippingNote ?? "ارسال از انبار تهران در ۲۴ ساعت کاری"}
        </p>
        <p className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-primary" /> {returnPolicy ?? "۷ روز ضمانت بازگشت کالا"}
        </p>
      </div>
    </div>
  );
}
