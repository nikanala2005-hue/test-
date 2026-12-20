import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Copy, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatFaDateTime, priceLabel, toFaDigits } from "@/lib/format";
import { formatToman } from "@/lib/format";

export const metadata: Metadata = {
  title: "سفارش ثبت شد",
  robots: { index: false },
};

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) notFound();

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-line p-6 text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-turquoise-soft text-navy">
            <CheckCircle2 size={28} />
          </span>
          <h1 className="text-lg font-extrabold">سفارش شما با موفقیت ثبت شد</h1>
          <p className="mt-1.5 text-xs leading-6 text-muted">
            کارشناسان PaperNest برای هماهنگی ارسال با شما تماس می‌گیرند. وضعیت پرداخت این سفارش «در انتظار» است زیرا درگاه
            پرداخت آنلاین هنوز متصل نشده است.
          </p>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-cream/70 p-3">
              <p className="text-[10px] text-muted">شماره سفارش</p>
              <p className="mt-0.5 text-sm font-extrabold text-primary" dir="ltr">
                {order.orderNumber}
              </p>
            </div>
            <div className="rounded-xl bg-cream/70 p-3">
              <p className="text-[10px] text-muted">کد رهگیری</p>
              <p className="mt-0.5 text-sm font-extrabold text-ink" dir="ltr">
                {order.trackingCode}
              </p>
            </div>
            <div className="rounded-xl bg-cream/70 p-3">
              <p className="text-[10px] text-muted">تاریخ ثبت</p>
              <p className="mt-0.5 text-[12px] font-medium">{formatFaDateTime(order.createdAt)}</p>
            </div>
            <div className="rounded-xl bg-cream/70 p-3">
              <p className="text-[10px] text-muted">مبلغ کل</p>
              <p className="mt-0.5 text-[12px] font-bold text-primary">{priceLabel(order.total)}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-line p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Package size={16} className="text-primary" /> اقلام سفارش
          </h2>
          <ul className="space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-2 text-[12px]">
                <img src={item.image} alt={item.name} width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="text-muted">×{toFaDigits(item.quantity)}</span>
                <span className="font-bold text-primary">{formatToman(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 space-y-1 border-t border-line pt-3 text-[12px]">
            <div className="flex justify-between">
              <span className="text-muted">جمع کالاها</span>
              <span>{formatToman(order.subtotal)} تومان</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">ارسال</span>
              <span>{order.shippingCost === 0 ? "رایگان" : `${formatToman(order.shippingCost)} تومان`}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-primary">
                <span>تخفیف</span>
                <span>{formatToman(order.discount)} تومان</span>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-sm font-bold">
              <span>قابل پرداخت</span>
              <span className="text-primary">{priceLabel(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/account/orders" className="btn-primary flex-1 py-2.5 text-sm">
            پیگیری سفارش‌ها
          </Link>
          <Link href="/products" className="btn-outline flex-1 py-2.5 text-sm">
            ادامه خرید
          </Link>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <Copy size={12} /> شماره سفارش را برای پیگیری نگه دارید.
        </p>
      </div>
    </div>
  );
}
