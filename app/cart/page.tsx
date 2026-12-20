import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getAppliedCoupon, getCartSummary, shippingCostFor } from "@/lib/cart";
import { formatToman, priceLabel, toFaDigits } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CartItems } from "@/components/cart/CartItems";
import { CouponBox } from "@/components/cart/CouponBox";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "سبد خرید شما در فروشگاه PaperNest",
  robots: { index: false },
};

export default async function CartPage() {
  const cart = await getCartSummary();
  const coupon = await getAppliedCoupon(cart.subtotal);
  const shipping = shippingCostFor("post", cart.subtotal);
  const total = Math.max(0, cart.subtotal + shipping - (coupon?.discount ?? 0));

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "سبد خرید" }]} />
      <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">سبد خرید</h1>

      {cart.items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-16 text-center">
          <span className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-primary-tint text-primary">
            <ShoppingBag size={26} />
          </span>
          <p className="text-base font-bold">سبد خرید شما خالی است</p>
          <p className="mt-1 text-xs text-muted">محصولات رنگارنگ PaperNest را ببینید و خرید را شروع کنید.</p>
          <Link href="/products" className="btn-primary mt-5 px-6 py-2.5 text-sm">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <CartItems items={cart.items} />
          </div>

          <aside className="h-fit rounded-2xl border border-line p-4 lg:sticky lg:top-[150px]">
            <h2 className="mb-3 text-sm font-bold">خلاصه سفارش</h2>
            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">جمع کالاها ({toFaDigits(cart.count)})</span>
                <span className="font-semibold">{priceLabel(cart.subtotal)}</span>
              </div>
              {cart.savings > 0 && (
                <div className="flex items-center justify-between text-turquoise">
                  <span>سود شما از خرید</span>
                  <span>{formatToman(cart.savings)} تومان</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted">هزینه ارسال (پست پیشتاز)</span>
                <span className="font-semibold">{shipping === 0 ? "رایگان" : priceLabel(shipping)}</span>
              </div>
              {coupon && (
                <div className="flex items-center justify-between text-primary">
                  <span>تخفیف ({coupon.code})</span>
                  <span>{formatToman(coupon.discount)} تومان</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-line pt-2 text-sm">
                <span className="font-bold">مبلغ قابل پرداخت</span>
                <span className="font-extrabold text-primary">{priceLabel(total)}</span>
              </div>
            </div>

            <div className="mt-3">
              <CouponBox subtotal={cart.subtotal} applied={coupon ? { code: coupon.code, discount: coupon.discount } : null} />
            </div>

            <Link href="/checkout" className="btn-primary mt-4 w-full py-3 text-sm">
              ادامه فرآیند خرید
            </Link>
            <Link href="/products" className="btn-ghost mt-1 w-full py-2 text-xs">
              افزودن محصول دیگر
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
