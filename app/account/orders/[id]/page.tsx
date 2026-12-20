import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, Package, Truck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFaDateTime, formatToman, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_STEPS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();

  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: { items: true, payment: true },
  });
  if (!order) notFound();

  const stepIndex = ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number]);

  return (
    <div>
      <Link href="/account/orders" className="mb-3 inline-flex items-center gap-1 text-[11px] text-muted hover:text-primary">
        <ArrowRight size={13} /> بازگشت به سفارش‌ها
      </Link>

      <div className="rounded-2xl border border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold" dir="ltr">
              {order.orderNumber}
            </h1>
            <p className="mt-0.5 text-[11px] text-muted">{formatFaDateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`chip text-[10px] ${ORDER_STATUS_LABELS[order.status]?.className}`}>
              {ORDER_STATUS_LABELS[order.status]?.label}
            </span>
            <span className={`chip text-[10px] ${PAYMENT_STATUS_LABELS[order.paymentStatus]?.className}`}>
              {PAYMENT_STATUS_LABELS[order.paymentStatus]?.label}
            </span>
          </div>
        </div>

        {order.status !== "CANCELED" && (
          <ol className="mt-4 grid grid-cols-4 gap-1">
            {ORDER_STEPS.map((s, i) => (
              <li key={s} className="text-center">
                <span className={`mx-auto block h-2 w-full rounded-full ${i <= stepIndex ? "bg-primary" : "bg-line"}`} />
                <span className={`mt-1 block text-[10px] ${i <= stepIndex ? "font-semibold text-primary" : "text-muted"}`}>
                  {ORDER_STATUS_LABELS[s].label}
                </span>
              </li>
            ))}
          </ol>
        )}

        {order.trackingCode && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-cream px-3 py-2 text-[11px] text-navy">
            <Truck size={14} className="text-primary" /> کد رهگیری مرسوله:{" "}
            <span className="font-bold" dir="ltr">
              {order.trackingCode}
            </span>
          </p>
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-line p-4">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
          <Package size={15} className="text-primary" /> اقلام سفارش
        </h2>
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-2 py-2">
              <img src={item.image} alt={item.name} width={48} height={48} className="h-12 w-12 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium">{item.name}</span>
                {item.variant && <span className="block text-[10px] text-muted">{item.variant}</span>}
              </span>
              <span className="text-[11px] text-muted">×{toFaDigits(item.quantity)}</span>
              <span className="text-[12px] font-bold text-primary">{formatToman(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line p-4">
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
            <MapPin size={15} className="text-primary" /> آدرس تحویل
          </h2>
          <p className="text-[12px] leading-6 text-muted">
            {order.customerName} — {toFaDigits(order.phone)}
            <br />
            {order.province}، {order.city}، {order.address}
            <br />
            کد پستی: {toFaDigits(order.postalCode)}
          </p>
        </div>

        <div className="rounded-2xl border border-line p-4">
          <h2 className="mb-2 text-sm font-bold">صورتحساب</h2>
          <div className="space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-muted">جمع کالاها</span>
              <span>{formatToman(order.subtotal)} تومان</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">ارسال ({order.shippingMethod})</span>
              <span>{order.shippingCost === 0 ? "رایگان" : `${formatToman(order.shippingCost)} تومان`}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-primary">
                <span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span>
                <span>{formatToman(order.discount)} تومان</span>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold">
              <span>مبلغ کل</span>
              <span className="text-primary">{priceLabel(order.total)}</span>
            </div>
          </div>
          <p className="mt-2 rounded-lg bg-cream px-2 py-1.5 text-[10px] leading-5 text-muted">
            وضعیت پرداخت: {PAYMENT_STATUS_LABELS[order.paymentStatus]?.label} — درگاه پرداخت آنلاین هنوز متصل نشده است.
          </p>
        </div>
      </div>
    </div>
  );
}
