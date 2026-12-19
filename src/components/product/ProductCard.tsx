'use client';

import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Rating } from '@/components/ui/Rating';
import { discountPercent, formatPrice } from '@/lib/format';

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  nameEn?: string | null;
  price: number;
  compareAtPrice?: number | null;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  bestseller?: boolean;
  images: { url: string; alt?: string | null }[];
  category?: { name: string; slug: string } | null;
  variants?: { id: string; color: string; colorHex: string; size?: string | null; stock: number }[];
  stock?: number;
};

export function ProductCard({
  product,
  tone = 'light',
  showCategory = true,
  showRating = true,
  className = '',
}: {
  product: CardProduct;
  tone?: 'light' | 'dark';
  showCategory?: boolean;
  showRating?: boolean;
  className?: string;
}) {
  const { addLine, openCart } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { toast } = useToast();

  const image = product.images?.[0]?.url || '/images/products/bag-01.jpg';
  const hover = product.images?.[1]?.url;
  const discount = discountPercent(product.price, product.compareAtPrice);
  const saved = isSaved(product.id);
  const variants = product.variants || [];
  const firstVariant = variants.find((v) => v.stock > 0) || variants[0];

  const dark = tone === 'dark';

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle({
      id: product.id,
      slug: product.slug,
      name: product.name,
      image,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
    });
    toast({
      title: added ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد',
      description: product.name,
      tone: added ? 'success' : 'info',
    });
  }

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!firstVariant || firstVariant.stock <= 0) {
      toast({ title: 'این محصول موجود نیست', tone: 'error' });
      return;
    }
    addLine({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      color: firstVariant.color,
      colorHex: firstVariant.colorHex,
      size: firstVariant.size || null,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      quantity: 1,
      maxQuantity: firstVariant.stock,
    });
    openCart();
    toast({ title: 'به سبد خرید اضافه شد', description: product.name });
  }

  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className={`relative overflow-hidden ${dark ? 'bg-ink-800' : 'bg-cream-100'}`}>
        <Link href={`/product/${product.slug}`} className="block" aria-label={product.name}>
          <div className="aspect-square w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={product.images?.[0]?.alt || product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-all duration-[900ms] ease-luxe group-hover:scale-[1.05] group-hover:opacity-0"
            />
            {hover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hover}
                alt=""
                aria-hidden
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-[900ms] ease-luxe group-hover:scale-[1.05] group-hover:opacity-100"
              />
            ) : null}
          </div>
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col gap-1">
            {discount > 0 ? (
              <span className="bg-ink-900 px-2 py-1 text-[10px] font-medium text-cream-100">
                {new Intl.NumberFormat('fa-IR').format(discount)}٪ تخفیف
              </span>
            ) : null}
            {product.isNew ? (
              <span className="bg-white/90 px-2 py-1 text-[10px] font-medium text-ink">جدید</span>
            ) : null}
            {product.bestseller ? (
              <span className="bg-cream-300 px-2 py-1 text-[10px] font-medium text-ink-900">پرفروش</span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-pressed={saved}
            className={`pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
              dark
                ? 'bg-ink-900/60 text-cream-100 hover:bg-ink-900'
                : 'bg-white/85 text-ink hover:bg-white'
            }`}
          >
            <Heart size={15} className={saved ? 'fill-current text-rose-600' : ''} />
          </button>
        </div>

        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 ease-luxe group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleQuickAdd}
            className={`flex w-full items-center justify-center gap-2 border py-2.5 text-[12px] font-medium transition-colors ${
              dark
                ? 'border-cream-100/30 bg-cream-100/10 text-cream-100 backdrop-blur hover:bg-cream-100 hover:text-ink-900'
                : 'border-transparent bg-white/95 text-ink shadow-sm hover:bg-ink-900 hover:text-cream-100'
            }`}
          >
            <ShoppingBag size={14} />
            افزودن سریع به سبد
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        {showCategory && product.category ? (
          <Link
            href={`/shop?category=${product.category.slug}`}
            className={`text-[11px] ${dark ? 'text-cream-400/70' : 'text-muted'} hover:underline`}
          >
            {product.category.name}
          </Link>
        ) : null}
        <h3 className={`mt-1 text-[13.5px] font-medium leading-6 ${dark ? 'text-cream-100' : 'text-ink'}`}>
          <Link href={`/product/${product.slug}`} className="transition-opacity hover:opacity-70">
            {product.name}
          </Link>
        </h3>
        {showRating ? (
          <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" size={11} />
        ) : null}
        <div className="mt-2 flex items-baseline gap-2">
          <span className={`text-[14px] font-semibold ${dark ? 'text-cream-100' : 'text-ink'}`}>
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className={`text-[11px] line-through ${dark ? 'text-cream-400/60' : 'text-muted/70'}`}>
              {formatPrice(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
        {variants.length > 0 ? (
          <div className="mt-2.5 flex items-center gap-1.5">
            {Array.from(new Map(variants.map((v) => [v.colorHex, v])).values())
              .slice(0, 4)
              .map((v) => (
                <span
                  key={v.colorHex}
                  title={v.color}
                  className={`h-3 w-3 rounded-full border ${dark ? 'border-cream-100/40' : 'border-line'}`}
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
