import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, Package, Truck, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatFaDateTime, formatToman, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payment: true },
  });
  if (!order) notFound();

  return (
    <div className="space-y-3">
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-primary">
        <ArrowRight size={13} /> بازگشت به فهرست سفارش‌ها
      </Link>

      <div className="rounded-2xl border border-line bg-white p-4">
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

        <div className="mt-4 border-t border-line pt-3">
          <OrderStatusSelect orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />
        </div>

        {order.trackingCode && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-cream px-3 py-2 text-[11px] text-navy">
            <Truck size={14} className="text-primary" /> کد رهگیری مرسوله:{" "}
            <span className="font-bold" dir="ltr">
              {order.trackingCode}
            </span>
          </p>
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
            <MapPin size={15} className="text-primary" /> اطلاعات مشتری و آدرس
          </h2>
          <div className="space-y-1 text-[12px] leading-6 text-muted">
            <p>
              نام: <span className="font-semibold text-ink">{order.customerName}</span>
            </p>
            {order.email && (
              <p dir="ltr" className="text-right">
                {order.email}
              </p>
            )}
            <p dir="ltr" className="text-right">
              {toFaDigits(order.phone)}
            </p>
            <p className="pt-1">
              {order.province}، {order.city}، {order.address}
            </p>
            <p>کد پستی: {toFaDigits(order.postalCode)}</p>
            {order.note && (
              <p className="pt-1">
                یادداشت مشتری: <span className="text-ink">{order.note}</span>
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold">
            <Wallet size={15} className="text-primary" /> پرداخت
          </h2>
          <div className="space-y-1 text-[12px] text-muted">
            <p>
              درگاه پرداخت:{" "}
              <span className="font-semibold text-ink" dir="ltr">
                {order.payment?.provider ?? "pending"}
              </span>
            </p>
            <p>
              وضعیت پرداخت:{" "}
              <span className="font-semibold text-ink">
                {PAYMENT_STATUS_LABELS[order.paymentStatus]?.label}
              </span>
            </p>
            {order.payment?.reference && (
              <p>
                مرجع پرداخت:{" "}
                <span className="font-semibold text-ink" dir="ltr">
                  {order.payment.reference}
                </span>
              </p>
            )}
            {order.payment?.paidAt && <p>تاریخ پرداخت: {formatFaDateTime(order.payment.paidAt)}</p>}
          </div>
          <p className="mt-2 rounded-lg bg-cream px-2 py-1.5 text-[10px] leading-5 text-muted">
            درگاه پرداخت آنلاین هنوز متصل نشده است؛ پرداخت‌ها تا اتصال درگاه در وضعیت «در انتظار پرداخت» می‌مانند.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-2 text-sm font-bold">صورتحساب</h2>
          <div className="space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-muted">جمع کالاها</span>
              <span>{priceLabel(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">ارسال ({order.shippingMethod})</span>
              <span>{order.shippingCost === 0 ? "رایگان" : priceLabel(order.shippingCost)}</span>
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
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
          <Package size={15} className="text-primary" /> اقلام سفارش
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead className="bg-cream/70 text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2 text-right font-medium">محصول</th>
                <th className="px-3 py-2 text-right font-medium">قیمت واحد</th>
                <th className="px-3 py-2 text-right font-medium">تعداد</th>
                <th className="px-3 py-2 text-right font-medium">جمع ردیف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5">
                    <span className="flex items-center gap-2">
                      <img
                        src={item.image}
                        alt={item.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{item.name}</span>
                        {item.variant && <span className="block text-[10px] text-muted">{item.variant}</span>}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5">{priceLabel(item.unitPrice)}</td>
                  <td className="px-3 py-2.5">{toFaDigits(item.quantity)}</td>
                  <td className="px-3 py-2.5 font-bold text-primary">{priceLabel(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
