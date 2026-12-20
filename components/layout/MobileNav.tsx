"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Heart, LayoutDashboard, LogOut, Package, ShoppingBag, User, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { toFaDigits } from "@/lib/format";
import type { SessionUserView } from "@/lib/types";

export function MobileNav({
  open,
  onClose,
  categories,
  user,
  wishlistCount,
  onCart,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  categories: { name: string; slug: string }[];
  user: SessionUserView | null;
  wishlistCount: number;
  onCart: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    onClose();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`fixed inset-0 z-[80] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-navy/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`absolute inset-y-0 right-0 flex w-[85%] max-w-[340px] flex-col bg-white transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="text-sm font-bold">منوی PaperNest</span>
          <button onClick={onClose} aria-label="بستن منو" className="rounded-full p-1.5 text-muted hover:bg-cream">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {!user && (
            <div className="mb-3 flex gap-2">
              <Link href="/login" className="btn-primary flex-1 py-2 text-xs">
                ورود
              </Link>
              <Link href="/register" className="btn-outline flex-1 py-2 text-xs">
                ثبت‌نام
              </Link>
            </div>
          )}
          {user && (
            <div className="mb-3 rounded-2xl bg-primary-tint px-3 py-2.5">
              <p className="text-sm font-bold text-primary">{user.name}</p>
              <p className="text-[11px] text-muted" dir="ltr">{user.email}</p>
            </div>
          )}

          <nav className="space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-cream hover:text-primary"
              >
                {item.label}
                <ChevronLeft size={15} className="text-muted" />
              </Link>
            ))}
          </nav>

          <p className="mb-1 mt-4 px-3 text-xs font-bold text-muted">دسته‌بندی محصولات</p>
          <nav className="space-y-0.5">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${c.slug}`}
                className="block rounded-xl px-3 py-2 text-[13px] text-muted transition hover:bg-cream hover:text-primary"
              >
                {c.name}
              </Link>
            ))}
          </nav>

          <div className="mt-4 space-y-0.5 border-t border-line pt-3">
            <button
              onClick={onCart}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-cream"
            >
              <ShoppingBag size={16} /> سبد خرید
            </button>
            <Link href="/wishlist" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-cream">
              <Heart size={16} /> علاقه‌مندی‌ها
              {wishlistCount > 0 && <span className="chip bg-pink-soft text-primary">{toFaDigits(wishlistCount)}</span>}
            </Link>
            {user && (
              <>
                <Link href="/account" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-cream">
                  <User size={16} /> حساب کاربری
                </Link>
                <Link href="/account/orders" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-cream">
                  <Package size={16} /> سفارش‌های من
                </Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink hover:bg-cream">
                    <LayoutDashboard size={16} /> پنل مدیریت
                  </Link>
                )}
                <button
                  onClick={onLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-primary hover:bg-pink-soft"
                >
                  <LogOut size={16} /> خروج از حساب
                </button>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
