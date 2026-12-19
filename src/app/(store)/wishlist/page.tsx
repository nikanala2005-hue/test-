'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatPrice } from '@/lib/format';

export default function WishlistPage() {
  const { items, remove, ready } = useWishlist();
  const { addLine, openCart } = useCart();
  const { toast } = useToast();

  if (!ready) {
    return (
      <div className="container-luxe py-16">
        <div className="skeleton h-8 w-40" />
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton aspect-square w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-luxe flex flex-col items-center justify-center py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-cream-100">
          <Heart size={30} strokeWidth={1.2} className="text-ink-700" />
        </div>
        <h1 className="mt-7 text-[22px] font-semibold text-ink">لیست علاقه‌مندی‌های شما خالی است</h1>
        <p className="mt-3 max-w-sm text-[12.5px] leading-7 text-muted">
          محصولات مورد علاقه خود را ذخیره کنید تا بعداً راحت‌تر پیدایشان کنید.
        </p>
        <Link href="/shop" className="btn-primary mt-8">
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="container-luxe py-10">
      <div className="flex items-end justify-between border-b border-line pb-5">
        <h1 className="text-[24px] font-semibold text-ink">علاقه‌مندی‌ها</h1>
        <p className="text-[12px] text-muted">{new Intl.NumberFormat('fa-IR').format(items.length)} محصول</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
        {items.map((item) => (
          <article key={item.id} className="group">
            <div className="relative aspect-square overflow-hidden bg-cream-100">
              <Link href={`/product/${item.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
                />
              </Link>
              <button
                type="button"
                onClick={() => {
                  remove(item.id);
                  toast({ title: 'از علاقه‌مندی‌ها حذف شد', tone: 'info' });
                }}
                aria-label="حذف از علاقه‌مندی‌ها"
                className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center bg-white/85 text-ink transition-colors hover:bg-white"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <h2 className="mt-3 text-[13px] font-medium text-ink">
              <Link href={`/product/${item.slug}`}>{item.name}</Link>
            </h2>
            <p className="mt-1 text-[12.5px] text-ink">{formatPrice(item.price)}</p>
            <button
              type="button"
              onClick={() => {
                addLine({
                  productId: item.id,
                  slug: item.slug,
                  name: item.name,
                  image: item.image,
                  color: 'استاندارد',
                  colorHex: '#1B1B1B',
                  size: null,
                  price: item.price,
                  compareAtPrice: item.compareAtPrice,
                  quantity: 1,
                  maxQuantity: 10,
                });
                openCart();
                toast({ title: 'به سبد خرید اضافه شد', description: item.name });
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 border border-line py-2.5 text-[11.5px] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream-100"
            >
              <ShoppingBag size={13} />
              افزودن به سبد
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
