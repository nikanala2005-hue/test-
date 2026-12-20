"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Package, ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { SearchBar } from "@/components/layout/SearchBar";
import { MobileNav } from "@/components/layout/MobileNav";
import { useCart } from "@/components/cart/CartProvider";
import { logoutAction } from "@/lib/actions/auth";
import { toFaDigits } from "@/lib/format";
import type { SessionUserView } from "@/lib/types";

export function HeaderBar({
  user,
  wishlistCount,
  categories,
}: {
  user: SessionUserView | null;
  wishlistCount: number;
  categories: { name: string; slug: string }[];
}) {
  const { cart, setOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <>
      <div className="container-page flex items-center gap-3 py-3">
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="باز کردن منو"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-ink lg:hidden"
        >
          <Menu size={19} />
        </button>

        <Logo className="shrink-0" />

        <div className="mx-auto hidden w-full max-w-xl flex-1 md:block">
          <SearchBar />
        </div>

        <div className="mr-auto flex items-center gap-1 sm:gap-1.5">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="حساب کاربری"
              className="flex items-center gap-1.5 rounded-xl px-2 py-2 text-ink transition hover:bg-primary-tint hover:text-primary"
            >
              <User size={20} />
              <span className="hidden text-xs font-medium lg:block">{user ? user.name.split(" ")[0] : "ورود / ثبت‌نام"}</span>
              <ChevronDown size={14} className={`hidden transition lg:block ${menuOpen ? "rotate-180" : ""}`} />
            </button>

            {menuOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift animate-fade-up">
                {user ? (
                  <>
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="text-sm font-bold">{user.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted" dir="ltr">{user.email}</p>
                    </div>
                    <MenuLink href="/account" icon={<User size={15} />} label="حساب کاربری" onNavigate={() => setMenuOpen(false)} />
                    <MenuLink href="/account/orders" icon={<Package size={15} />} label="سفارش‌های من" onNavigate={() => setMenuOpen(false)} />
                    <MenuLink href="/wishlist" icon={<Heart size={15} />} label="علاقه‌مندی‌ها" onNavigate={() => setMenuOpen(false)} />
                    {user.role === "ADMIN" && (
                      <MenuLink href="/admin" icon={<LayoutDashboard size={15} />} label="پنل مدیریت" onNavigate={() => setMenuOpen(false)} />
                    )}
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          setMenuOpen(false);
                          await logoutAction();
                        })
                      }
                      disabled={pending}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-pink-soft hover:text-primary"
                    >
                      <LogOut size={15} /> خروج از حساب
                    </button>
                  </>
                ) : (
                  <div className="p-1">
                    <p className="px-2 pb-2 pt-1 text-xs text-muted">برای پیگیری سفارش‌ها وارد شوید</p>
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary mb-2 w-full py-2 text-sm"
                    >
                      ورود به حساب
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-outline w-full py-2 text-sm"
                    >
                      ساخت حساب جدید
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link
            href="/wishlist"
            aria-label={`علاقه‌مندی‌ها (${wishlistCount})`}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-ink transition hover:bg-pink-soft hover:text-primary"
          >
            <Heart size={20} />
            {wishlistCount > 0 && <Badge value={wishlistCount} className="bg-pink text-navy" />}
          </Link>

          <button
            onClick={() => setOpen(true)}
            aria-label={`سبد خرید (${cart.count} کالا)`}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-ink transition hover:bg-primary-tint hover:text-primary"
          >
            <ShoppingBag size={20} />
            {cart.count > 0 && <Badge value={cart.count} />}
          </button>
        </div>
      </div>

      <div className="container-page pb-3 md:hidden">
        <SearchBar />
      </div>

      <MobileNav
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        categories={categories}
        user={user}
        wishlistCount={wishlistCount}
        onCart={() => {
          setDrawerOpen(false);
          setOpen(true);
        }}
        onLogout={() =>
          startTransition(async () => {
            setDrawerOpen(false);
            await logoutAction();
          })
        }
      />
    </>
  );
}

function MenuLink({
  href,
  icon,
  label,
  onNavigate,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink transition hover:bg-cream hover:text-primary"
    >
      {icon} {label}
    </Link>
  );
}

function Badge({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span
      className={`absolute -left-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white ${className}`}
    >
      {toFaDigits(value)}
    </span>
  );
}
