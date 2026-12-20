import type { Metadata } from "next";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Prisma, OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatFaDate, formatFaPhone, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "مدیریت سفارش‌ها", robots: { index: false } };

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const STATUS_KEYS = Object.keys(ORDER_STATUS_LABELS);

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const status = one(sp.status);

  const where: Prisma.OrderWhereInput = {};
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }
  if (STATUS_KEYS.includes(status)) where.status = status as OrderStatus;

  const [orders, statusCounts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { _count: { select: { items: true } } },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const countOf = (key: string) =>
    toFaDigits(statusCounts.find((s) => s.status === key)?._count._all ?? 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-extrabold">مدیریت سفارش‌ها</h1>
        <Link href="/api/admin/orders/export" className="btn-outline px-3 py-2 text-xs">
          <Download size={14} /> دریافت خروجی CSV
        </Link>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-white p-4">
        {STATUS_KEYS.map((key) => (
          <Link
            key={key}
            href={status === key ? "/admin/orders" : `/admin/orders?status=${key}`}
            className={`chip text-[10px] ${ORDER_STATUS_LABELS[key].className} ${
              status === key ? "ring-2 ring-primary/40" : ""
            }`}
          >
            {ORDER_STATUS_LABELS[key].label}: {countOf(key)}
          </Link>
        ))}
      </div>

      <form className="flex flex-wrap items-end gap-2 rounded-2xl border border-line bg-white p-4">
        <label className="min-w-[180px] flex-1">
          <span className="label">جستجو (شماره سفارش، نام یا موبایل مشتری)</span>
          <input name="q" defaultValue={q} className="input" placeholder="مثلاً PN-1024 یا نام مشتری" />
        </label>
        <label className="block">
          <span className="label">وضعیت</span>
          <select name="status" defaultValue={status} className="input">
            <option value="">همه وضعیت‌ها</option>
            {STATUS_KEYS.map((key) => (
              <option key={key} value={key}>
                {ORDER_STATUS_LABELS[key].label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-primary px-4 py-2.5 text-xs">
          <Search size={14} /> جستجو
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-[12px]">
          <thead className="bg-cream/70 text-[11px] text-muted">
            <tr>
              <th className="px-3 py-2.5 text-right font-medium">شماره سفارش</th>
              <th className="px-3 py-2.5 text-right font-medium">مشتری</th>
              <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
              <th className="px-3 py-2.5 text-right font-medium">تاریخ</th>
              <th className="px-3 py-2.5 text-right font-medium">اقلام</th>
              <th className="px-3 py-2.5 text-right font-medium">مبلغ کل</th>
              <th className="px-3 py-2.5 text-right font-medium">وضعیت</th>
              <th className="px-3 py-2.5 text-right font-medium">پرداخت</th>
              <th className="px-3 py-2.5 text-right font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-cream/40">
                <td className="px-3 py-2.5 font-bold" dir="ltr">
                  {o.orderNumber}
                </td>
                <td className="px-3 py-2.5">{o.customerName}</td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {formatFaPhone(o.phone)}
                </td>
                <td className="px-3 py-2.5 text-muted">{formatFaDate(o.createdAt)}</td>
                <td className="px-3 py-2.5">{toFaDigits(o._count.items)}</td>
                <td className="px-3 py-2.5 font-bold text-primary">{priceLabel(o.total)}</td>
                <td className="px-3 py-2.5">
                  <span className={`chip text-[9px] ${ORDER_STATUS_LABELS[o.status]?.className}`}>
                    {ORDER_STATUS_LABELS[o.status]?.label}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span className={`chip text-[9px] ${PAYMENT_STATUS_LABELS[o.paymentStatus]?.className}`}>
                    {PAYMENT_STATUS_LABELS[o.paymentStatus]?.label}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <Link href={`/admin/orders/${o.id}`} className="text-[10px] font-semibold text-primary hover:underline">
                    جزئیات
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-[11px] text-muted">
                  سفارشی با این مشخصات پیدا نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-[10px] text-muted">
        حداکثر {toFaDigits(30)} سفارش آخر نمایش داده می‌شود. برای دریافت همه سفارش‌ها از خروجی CSV استفاده کنید.
      </p>
    </div>
  );
}
