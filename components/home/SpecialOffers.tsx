import Link from "next/link";
import { ArrowLeft, Flame } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Countdown } from "@/components/home/Countdown";
import type { ProductCardData } from "@/lib/types";

export function SpecialOffers({
  products,
  wishlistIds = [],
  campaign,
}: {
  products: ProductCardData[];
  wishlistIds?: string[];
  campaign: { title: string; description: string | null; endsAt: Date } | null;
}) {
  if (products.length === 0) return null;

  return (
    <section className="container-page mt-12">
      <div className="rounded-[28px] border border-line bg-gradient-to-l from-pink-soft/70 via-white to-yellow/20 p-4 md:p-7">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white">
                <Flame size={16} />
              </span>
              پیشنهادهای شگفت‌انگیز
            </h2>
            <p className="mt-1.5 text-xs text-muted sm:text-sm">
              {campaign?.description ?? "تخفیف‌های محدود روی محصولات منتخب PaperNest"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {campaign && <Countdown endsAt={campaign.endsAt.toISOString()} />}
            <Link
              href="/products?discount=1"
              className="flex items-center gap-1 text-xs font-semibold text-primary transition hover:gap-2"
            >
              همه تخفیف‌ها <ArrowLeft size={14} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} wishlisted={wishlistIds.includes(p.id)} />
          ))}
        </div>
      </div>
    </section>
  );
}
