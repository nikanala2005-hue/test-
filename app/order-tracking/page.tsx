import type { Metadata } from "next";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { normalizeDigits } from "@/lib/normalize";
import { formatFaDateTime, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_STEPS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  description: "وضعیت سفارش خود را با شماره سفارش و شماره موبایل پیگیری کنید.",
  alternates: { canonical: "/order-tracking" },
};

export default async function OrderTrackingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orderNumber = (Array.isArray(sp.order) ? sp.order[0] : sp.order)?.trim() ?? "";
  const phone = normalizeDigits((Array.isArray(sp.phone) ? sp.phone[0] : sp.phone) ?? "");
  const searched = Boolean(orderNumber && phone);

  const order = searched
    ? await prisma.order.findFirst({
        where: { orderNumber, phone },
        include: { items: true },
      })
    : null;

  const stepIndex = order ? ORDER_STEPS.indexOf(order.status as (typeof ORDER_STEPS)[number]) : -1;

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "پیگیری سفارش" }]} />
      <div className="mx-auto mt-4 max-w-xl">
        <h1 className="text-xl font-extrabold">پیگیری سفارش</h1>
        <p className="mt-1 text-xs text-muted">شماره سفارش و شماره موبایلی که هنگام خرید وارد کرده‌اید را بنویسید.</p>

        <form className="mt-4 space-y-3 rounded-2xl border border-line p-4">
          <label className="block">
            <span className="label">شماره سفارش</span>
            <input name="order" defaultValue={orderNumber} dir="ltr" required className="input" placeholder="PN-26123456" />
          </label>
          <label className="block">
            <span className="label">شماره موبایل</span>
            <input name="phone" defaultValue={phone} dir="ltr" required className="input" placeholder="09121234567" />
          </label>
          <button type="submit" className="btn-primary w-full py-2.5 text-sm">
            <Search size={15} /> مشاهده وضعیت
          </button>
        </form>

        {searched && !order && (
          <p className="mt-3 rounded-xl bg-pink-soft px-3 py-2 text-[12px] text-primary">
            سفارشی با این شماره سفارش و موبایل پیدا نشد. اطلاعات را بررسی کنید یا با پشتیبانی تماس بگیرید.
          </p>
        )}

        {order && (
          <div className="mt-3 rounded-2xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[12px] font-bold" dir="ltr">
                  {order.orderNumber}
                </p>
                <p className="text-[10px] text-muted">{formatFaDateTime(order.createdAt)}</p>
              </div>
              <span className={`chip text-[10px] ${ORDER_STATUS_LABELS[order.status]?.className}`}>
                {ORDER_STATUS_LABELS[order.status]?.label}
              </span>
            </div>

            {order.status !== "CANCELED" && (
              <ol className="mt-4 grid grid-cols-4 gap-1">
                {ORDER_STEPS.map((s, i) => (
                  <li key={s} className="text-center">
                    <span className={`mx-auto block h-2 w-full rounded-full ${i <= stepIndex ? "bg-primary" : "bg-line"}`} />
                    <span className={`mt-1 block text-[9.5px] ${i <= stepIndex ? "font-semibold text-primary" : "text-muted"}`}>
                      {ORDER_STATUS_LABELS[s].label}
                    </span>
                  </li>
                ))}
              </ol>
            )}

            <dl className="mt-4 space-y-1.5 text-[12px]">
              <div className="flex justify-between">
                <dt className="text-muted">تعداد اقلام</dt>
                <dd>{toFaDigits(order.items.length)} قلم</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">مبلغ سفارش</dt>
                <dd className="font-bold text-primary">{priceLabel(order.total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">وضعیت پرداخت</dt>
                <dd>{PAYMENT_STATUS_LABELS[order.paymentStatus]?.label}</dd>
              </div>
              {order.trackingCode && (
                <div className="flex justify-between">
                  <dt className="text-muted">کد رهگیری</dt>
                  <dd className="font-bold" dir="ltr">
                    {order.trackingCode}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
