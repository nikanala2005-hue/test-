import type { Metadata } from "next";
import Link from "next/link";
import { Heart, MapPin, Package, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFaDate, priceLabel, toFaDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "حساب کاربری", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser();

  const [orders, wishlistCount, address] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: { items: { take: 2 } },
    }),
    prisma.wishlistItem.count({ where: { userId: user.id } }),
    prisma.address.findFirst({ where: { userId: user.id }, orderBy: { isDefault: "desc" } }),
  ]);

  const spent = orders.filter((o) => o.status !== "CANCELED").reduce((s, o) => s + o.total, 0);

  const cards = [
    { label: "سفارش‌ها", value: toFaDigits(orders.length), icon: Package, href: "/account/orders" },
    { label: "علاقه‌مندی‌ها", value: toFaDigits(wishlistCount), icon: Heart, href: "/wishlist" },
    { label: "مجموع خرید", value: priceLabel(spent), icon: Wallet, href: "/account/orders" },
  ];

  return (
    <div>
      <h1 className="text-lg font-extrabold">سلام {user.name} 👋</h1>
      <p className="mt-1 text-xs text-muted">به داشبورد PaperNest خوش آمدید.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href} className="rounded-2xl border border-line p-4 transition hover:border-primary/30 hover:shadow-soft">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary">
              <Icon size={17} />
            </span>
            <p className="mt-2 text-[11px] text-muted">{label}</p>
            <p className="mt-0.5 text-sm font-extrabold text-ink">{value}</p>
          </Link>
        ))}
      </div>

      <section className="mt-6 rounded-2xl border border-line p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-[11px] font-semibold text-primary hover:underline">
            مشاهده همه
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-6 text-center text-xs text-muted">
            هنوز سفارشی ثبت نکرده‌اید.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-[12px] font-bold" dir="ltr">
                    {o.orderNumber}
                  </p>
                  <p className="text-[10px] text-muted">{formatFaDate(o.createdAt)}</p>
                </div>
                <span className={`chip text-[10px] ${ORDER_STATUS_LABELS[o.status]?.className}`}>
                  {ORDER_STATUS_LABELS[o.status]?.label}
                </span>
                <span className="text-[12px] font-bold text-primary">{priceLabel(o.total)}</span>
                <Link href={`/account/orders/${o.id}`} className="text-[11px] text-primary hover:underline">
                  جزئیات
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4 rounded-2xl border border-line p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold">آدرس پیش‌فرض</h2>
          <Link href="/account/addresses" className="text-[11px] font-semibold text-primary hover:underline">
            مدیریت آدرس‌ها
          </Link>
        </div>
        {address ? (
          <p className="flex items-start gap-2 text-[12px] leading-6 text-muted">
            <MapPin size={15} className="mt-0.5 shrink-0 text-primary" />
            {address.province}، {address.city}، {address.address} — کد پستی {toFaDigits(address.postalCode)}
          </p>
        ) : (
          <p className="text-[12px] text-muted">هنوز آدرسی ثبت نکرده‌اید.</p>
        )}
      </section>
    </div>
  );
}
