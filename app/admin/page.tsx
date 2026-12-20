import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Package, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatFaDate, formatToman, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "داشبورد مدیریت", robots: { index: false } };

export default async function AdminDashboardPage() {
  const [orders, customers, products, recentOrders, lowStock, topItems] = await Promise.all([
    prisma.order.findMany({ select: { total: true, status: true, createdAt: true, paymentStatus: true } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count(),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { items: { take: 1 } } }),
    prisma.product.findMany({
      where: { stock: { lte: 10 } },
      orderBy: { stock: "asc" },
      take: 6,
      select: { id: true, name: true, stock: true, slug: true },
    }),
    prisma.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const validOrders = orders.filter((o) => o.status !== "CANCELED");
  const revenue = validOrders.reduce((s, o) => s + o.total, 0);
  const paidRevenue = orders.filter((o) => o.paymentStatus === "PAID").reduce((s, o) => s + o.total, 0);
  const avgOrder = validOrders.length ? Math.round(revenue / validOrders.length) : 0;

  const days = Array.from({ length: 14 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - i));
    const key = date.toDateString();
    const total = validOrders
      .filter((o) => o.createdAt.toDateString() === key)
      .reduce((s, o) => s + o.total, 0);
    return { label: formatFaDate(date).split(" ")[0], total };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.total));

  const cards = [
    { label: "درآمد کل", value: priceLabel(revenue), icon: TrendingUp, hint: `${toFaDigits(validOrders.length)} سفارش` },
    { label: "سفارش‌ها", value: toFaDigits(orders.length), icon: ShoppingCart, hint: `میانگین سبد ${formatToman(avgOrder)}` },
    { label: "مشتریان", value: toFaDigits(customers), icon: Users, hint: "حساب‌های ثبت‌شده" },
    { label: "محصولات", value: toFaDigits(products), icon: Package, hint: `${toFaDigits(lowStock.length)} کالا کم‌موجود` },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary">
              <Icon size={17} />
            </span>
            <p className="mt-2 text-[11px] text-muted">{label}</p>
            <p className="mt-0.5 text-base font-extrabold text-ink">{value}</p>
            <p className="mt-0.5 text-[10px] text-muted">{hint}</p>
          </div>
        ))}
      </div>

      <p className="rounded-xl border border-line bg-white px-3 py-2 text-[11px] text-muted">
        درآمد کل شامل سفارش‌های نمونه است. درآمد تأییدشده (پرداخت‌شده): {priceLabel(paidRevenue)} — درگاه پرداخت آنلاین
        هنوز متصل نشده و پرداخت‌ها در وضعیت «در انتظار» هستند.
      </p>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold">فروش ۱۴ روز گذشته</h2>
          <div className="flex h-40 items-end gap-1.5">
            {days.map((d, i) => (
              <div key={i} className="group flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[9px] text-muted opacity-0 transition group-hover:opacity-100">
                  {d.total ? formatToman(d.total) : "۰"}
                </span>
                <div
                  className="w-full rounded-t-md bg-primary/80 transition group-hover:bg-primary"
                  style={{ height: `${Math.max(4, (d.total / maxDay) * 128)}px` }}
                />
                <span className="text-[9px] text-muted">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-3 text-sm font-bold">پرفروش‌ترین محصولات</h2>
          {topItems.length === 0 ? (
            <p className="text-[11px] text-muted">داده‌ای ثبت نشده است.</p>
          ) : (
            <ol className="space-y-2">
              {topItems.map((item, i) => (
                <li key={item.name} className="flex items-center gap-2 text-[11px]">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-cream text-[9px] font-bold text-primary">
                    {toFaDigits(i + 1)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  <span className="text-muted">{toFaDigits(item._sum.quantity ?? 0)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold">آخرین سفارش‌ها</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-[11px] text-primary hover:underline">
              همه سفارش‌ها <ArrowLeft size={12} />
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {recentOrders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-[11px] font-bold" dir="ltr">
                  {o.orderNumber}
                </span>
                <span className="text-[11px] text-muted">{o.customerName}</span>
                <span className={`chip text-[9px] ${ORDER_STATUS_LABELS[o.status]?.className}`}>
                  {ORDER_STATUS_LABELS[o.status]?.label}
                </span>
                <span className="text-[11px] font-bold text-primary">{formatToman(o.total)}</span>
                <Link href={`/admin/orders/${o.id}`} className="text-[10px] text-primary hover:underline">
                  جزئیات
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold">
            <AlertTriangle size={15} className="text-yellow" /> هشدار کم‌موجودی
          </h2>
          <ul className="space-y-2">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 text-[11px]">
                <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1 truncate hover:text-primary">
                  {p.name}
                </Link>
                <span className={`chip text-[9px] ${p.stock <= 3 ? "bg-pink-soft text-primary" : "bg-cream text-muted"}`}>
                  {toFaDigits(p.stock)} عدد
                </span>
              </li>
            ))}
            {lowStock.length === 0 && <li className="text-[11px] text-muted">موجودی همه محصولات مناسب است.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
