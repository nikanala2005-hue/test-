import type { Metadata } from "next";
import { Search, Users } from "lucide-react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatFaDate, priceLabel, toFaDigits } from "@/lib/format";

export const metadata: Metadata = { title: "مشتریان", robots: { index: false } };

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = one(sp.q).trim();

  const where: Prisma.UserWhereInput = { role: "CUSTOMER" };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }

  const customers = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: { select: { total: true, status: true } },
    },
  });

  const rows = customers.map((c) => {
    const validOrders = c.orders.filter((o) => o.status !== "CANCELED");
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      createdAt: c.createdAt,
      orderCount: validOrders.length,
      totalSpend: validOrders.reduce((s, o) => s + o.total, 0),
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-1.5 text-base font-extrabold">
          <Users size={17} className="text-primary" /> مشتریان
        </h1>
        <span className="text-[11px] text-muted">{toFaDigits(rows.length)} مشتری</span>
      </div>

      <form className="flex flex-wrap items-end gap-2 rounded-2xl border border-line bg-white p-4">
        <label className="min-w-[220px] flex-1">
          <span className="label">جستجو (نام، ایمیل یا موبایل)</span>
          <input name="q" defaultValue={q} className="input" placeholder="مثلاً سارا یا ۰۹۱۲..." />
        </label>
        <button type="submit" className="btn-primary px-4 py-2.5 text-xs">
          <Search size={14} /> جستجو
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-[12px]">
          <thead className="bg-cream/70 text-[11px] text-muted">
            <tr>
              <th className="px-3 py-2.5 text-right font-medium">نام</th>
              <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
              <th className="px-3 py-2.5 text-right font-medium">موبایل</th>
              <th className="px-3 py-2.5 text-right font-medium">تاریخ ثبت‌نام</th>
              <th className="px-3 py-2.5 text-right font-medium">تعداد سفارش</th>
              <th className="px-3 py-2.5 text-right font-medium">مجموع خرید</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-cream/40">
                <td className="px-3 py-2.5 font-medium">{c.name}</td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {c.email}
                </td>
                <td className="px-3 py-2.5 text-muted" dir="ltr">
                  {c.phone ? toFaDigits(c.phone) : "—"}
                </td>
                <td className="px-3 py-2.5 text-muted">{formatFaDate(c.createdAt)}</td>
                <td className="px-3 py-2.5">{toFaDigits(c.orderCount)}</td>
                <td className="px-3 py-2.5 font-bold text-primary">{priceLabel(c.totalSpend)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-[11px] text-muted">
                  مشتری‌ای با این مشخصات پیدا نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
