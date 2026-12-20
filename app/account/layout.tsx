import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, LayoutDashboard, MapPin, Package, User } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";

const links = [
  { href: "/account", label: "داشبورد", icon: LayoutDashboard },
  { href: "/account/orders", label: "سفارش‌های من", icon: Package },
  { href: "/account/addresses", label: "آدرس‌ها", icon: MapPin },
  { href: "/account/profile", label: "اطلاعات حساب", icon: User },
  { href: "/wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="container-page py-6">
      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl border border-line p-3 lg:sticky lg:top-[150px]">
          <div className="mb-3 rounded-xl bg-primary-tint px-3 py-3">
            <p className="text-[13px] font-bold text-primary">{user.name}</p>
            <p className="mt-0.5 text-[11px] text-muted" dir="ltr">
              {user.email}
            </p>
          </div>
          <nav className="space-y-0.5">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] text-ink transition hover:bg-cream hover:text-primary"
              >
                <Icon size={16} className="text-muted" /> {label}
              </Link>
            ))}
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-primary transition hover:bg-primary-tint"
              >
                <LayoutDashboard size={16} /> پنل مدیریت
              </Link>
            )}
            <form action={logoutAction}>
              <button type="submit" className="mt-1 w-full rounded-xl px-3 py-2.5 text-right text-[13px] text-muted transition hover:bg-pink-soft hover:text-primary">
                خروج از حساب
              </button>
            </form>
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
