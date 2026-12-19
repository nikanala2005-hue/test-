'use client';

import { useMemo, useState } from 'react';
import { Check, Heart, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { formatPrice, toFa } from '@/lib/format';

type Variant = { id: string; color: string; colorHex: string; size?: string | null; stock: number };

export function ProductPurchase({
  product,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    compareAtPrice?: number | null;
    image: string;
    variants: Variant[];
  };
}) {
  const { addLine, openCart } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { toast } = useToast();

  const colors = useMemo(() => {
    const map = new Map<string, { color: string; colorHex: string; stock: number }>();
    for (const v of product.variants) {
      const entry = map.get(v.colorHex);
      map.set(v.colorHex, {
        color: v.color,
        colorHex: v.colorHex,
        stock: (entry?.stock || 0) + v.stock,
      });
    }
    return Array.from(map.values());
  }, [product.variants]);

  const [colorHex, setColorHex] = useState(colors[0]?.colorHex || '');
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const sizes = useMemo(
    () => product.variants.filter((v) => v.colorHex === colorHex && v.size).map((v) => v),
    [product.variants, colorHex]
  );

  const variant = useMemo(() => {
    if (sizes.length) return sizes.find((s) => s.size === size) || null;
    return product.variants.find((v) => v.colorHex === colorHex) || null;
  }, [product.variants, sizes, size, colorHex]);

  const selectedColor = colors.find((c) => c.colorHex === colorHex);
  const stock = variant?.stock ?? selectedColor?.stock ?? 0;
  const saved = isSaved(product.id);
  const discount = product.compareAtPrice && product.compareAtPrice > product.price;

  function add(openDrawer: boolean) {
    if (sizes.length && !size) {
      toast({ title: 'لطفاً سایز را انتخاب کنید', tone: 'error' });
      return;
    }
    if (stock <= 0) {
      toast({ title: 'این ترکیب رنگ و سایز موجود نیست', tone: 'error' });
      return;
    }
    addLine({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      color: selectedColor?.color || 'استاندارد',
      colorHex: colorHex || '#1B1B1B',
      size: variant?.size || null,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      quantity: qty,
      maxQuantity: stock,
    });
    if (openDrawer) openCart();
    toast({ title: 'به سبد خرید اضافه شد', description: `${product.name} × ${toFa(qty)}` });
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-[24px] font-semibold text-ink">{formatPrice(product.price)}</span>
        {discount ? (
          <span className="text-[14px] text-muted line-through">{formatPrice(product.compareAtPrice!)}</span>
        ) : null}
      </div>

      <div>
        <p className="mb-3 text-[12px] font-medium text-ink">
          رنگ: <span className="font-normal text-muted">{selectedColor?.color}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {colors.map((c) => (
            <button
              key={c.colorHex}
              type="button"
              onClick={() => {
                setColorHex(c.colorHex);
                setSize(null);
              }}
              aria-label={c.color}
              aria-pressed={c.colorHex === colorHex}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                c.colorHex === colorHex ? 'border-ink' : 'border-line hover:border-ink/40'
              }`}
            >
              <span className="h-6 w-6 rounded-full border border-black/5" style={{ backgroundColor: c.colorHex }} />
            </button>
          ))}
        </div>
      </div>

      {sizes.length > 0 ? (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[12px] font-medium text-ink">سایز</p>
            <span className="text-[10.5px] text-muted">راهنمای سایز: اندازه معمولی</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSize(s.size!)}
                disabled={s.stock <= 0}
                aria-pressed={size === s.size}
                className={`h-10 min-w-12 border px-3 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                  size === s.size ? 'border-ink bg-ink text-cream-100' : 'border-line text-ink hover:border-ink'
                }`}
              >
                {s.size}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, stock)} />
        <span className={`text-[11.5px] ${stock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
          {stock > 0 ? `${toFa(stock)} عدد در انبار` : 'ناموجود'}
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => add(true)} className="btn-primary flex-1 py-4">
          <ShoppingBag size={16} />
          افزودن به سبد خرید
        </button>
        <button
          type="button"
          onClick={() => {
            const added = toggle({
              id: product.id,
              slug: product.slug,
              name: product.name,
              image: product.image,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
            });
            toast({ title: added ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد', tone: added ? 'success' : 'info' });
          }}
          className="btn-outline px-6 py-4"
          aria-pressed={saved}
        >
          <Heart size={16} className={saved ? 'fill-rose-600 text-rose-600' : ''} />
          {saved ? 'ذخیره شده' : 'علاقه‌مندی'}
        </button>
      </div>

      <div className="space-y-2.5 border-t border-line pt-6 text-[11.5px] text-muted">
        <p className="flex items-center gap-2">
          <Truck size={15} className="text-ink-700" />
          ارسال رایگان برای سفارش‌های بالای ۵٫۰۰۰٫۰۰۰ تومان
        </p>
        <p className="flex items-center gap-2">
          <Check size={15} className="text-ink-700" />
          اصالت چرم طبیعی و گارانتی ۶ ماهه دوخت
        </p>
      </div>
    </div>
  );
}
