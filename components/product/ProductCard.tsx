import Link from "next/link";
import { Rating } from "@/components/ui/Rating";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { WishlistButton } from "@/components/product/WishlistButton";
import { discountPercent, formatToman, toFaDigits } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  wishlisted = false,
  className,
  compact = false,
}: {
  product: ProductCardData;
  wishlisted?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const discount = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-2xl border border-line bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-soft",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-cream">
        <Link href={`/products/${product.slug}`} aria-label={product.name}>
          <img
            src={product.image}
            alt={product.name}
            width={420}
            height={420}
            loading="lazy"
            className={cn(
              "h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]",
              soldOut && "opacity-60",
            )}
          />
        </Link>

        <div className="absolute right-2 top-2 flex flex-col items-end gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              {toFaDigits(discount)}٪
            </span>
          )}
          {product.badge && (
            <span className="rounded-full bg-yellow px-2 py-0.5 text-[11px] font-bold text-navy shadow-sm">
              {product.badge}
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold text-white">ناموجود</span>
          )}
        </div>

        <div className="absolute left-2 top-2">
          <WishlistButton productId={product.id} active={wishlisted} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        {product.categoryName && !compact && (
          <span className="mb-1 text-[11px] text-muted">{product.categoryName}</span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.6rem] text-[13px] font-semibold leading-6 text-ink transition hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center justify-between gap-1">
          <Rating value={product.rating} count={product.reviewCount} size={12} showValue={false} />
          <span className="text-[11px] text-muted">{toFaDigits(product.reviewCount)} نظر</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div className="min-w-0">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="text-[11px] text-muted line-through">{formatToman(product.compareAtPrice)}</div>
            )}
            <div className="flex items-baseline gap-1">
              <span className="text-[15px] font-extrabold text-primary">{formatToman(product.price)}</span>
              <span className="text-[10px] text-muted">تومان</span>
            </div>
          </div>
          <AddToCartButton productId={product.id} iconOnly disabled={soldOut} />
        </div>
      </div>
    </article>
  );
}
