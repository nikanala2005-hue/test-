import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFaDate, formatFaDateTime, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_STEPS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "سفارش‌های من", robots: { index: false } };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: { take: 3 } },
  });

  return (
    <div>
      <h1 className="text-lg font-extrabold">سفارش‌های من</h1>
      <p className="mt-1 text-xs text-muted">وضعیت سفارش‌ها و کد رهگیری را اینجا ببینید.</p>

      {orders.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-line py-12 text-center">
          <p className="text-sm font-bold">هنوز سفارشی ثبت نکرده‌اید</p>
          <Link href="/products" className="btn-primary mt-3 inline-flex px-5 py-2 text-xs">
            شروع خرید
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => {
            const stepIndex = ORDER_STEPS.indexOf(o.status as (typeof ORDER_STEPS)[number]);
            return (
              <li key={o.id} className="rounded-2xl border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-bold" dir="ltr">
                      {o.orderNumber}
                    </p>
                    <p className="text-[10px] text-muted">{formatFaDate(o.createdAt)}</p>
                  </div>
                  <span className={`chip text-[10px] ${ORDER_STATUS_LABELS[o.status]?.className}`}>
                    {ORDER_STATUS_LABELS[o.status]?.label}
                  </span>
                  <span className={`chip text-[10px] ${PAYMENT_STATUS_LABELS[o.paymentStatus]?.className}`}>
                    {PAYMENT_STATUS_LABELS[o.paymentStatus]?.label}
                  </span>
                  <span className="text-[12px] font-bold text-primary">{priceLabel(o.total)}</span>
                  <Link href={`/account/orders/${o.id}`} className="btn-outline px-3 py-1.5 text-[11px]">
                    جزئیات سفارش
                  </Link>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {o.items.map((i) => (
                    <img
                      key={i.id}
                      src={i.image}
                      alt={i.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  ))}
                  <span className="text-[11px] text-muted">{toFaDigits(o.items.length)} قلم کالا</span>
                </div>

                {o.status !== "CANCELED" && stepIndex >= 0 && (
                  <div className="mt-3 flex items-center gap-1">
                    {ORDER_STEPS.map((s, i) => (
                      <div key={s} className="flex flex-1 items-center gap-1">
                        <span
                          className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? "bg-primary" : "bg-line"}`}
                          aria-hidden="true"
                        />
                        <span className={`hidden text-[9px] sm:block ${i <= stepIndex ? "text-primary" : "text-muted"}`}>
                          {ORDER_STATUS_LABELS[s].label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
