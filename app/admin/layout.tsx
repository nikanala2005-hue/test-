import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
  FileText,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Logo } from "@/components/layout/Logo";

const links = [
  { href: "/admin", label: "داشبورد و تحلیل", icon: BarChart3 },
  { href: "/admin/products", label: "محصولات", icon: Boxes },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: Tags },
  { href: "/admin/brands", label: "برندها", icon: Package },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingCart },
  { href: "/admin/customers", label: "مشتریان", icon: Users },
  { href: "/admin/content", label: "مدیریت صفحه اصلی", icon: LayoutDashboard },
  { href: "/admin/blog", label: "وبلاگ", icon: FileText },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/account");

  return (
    <div className="min-h-[70vh] bg-cream/40">
      <div className="container-page grid gap-4 py-5 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-2xl bg-navy p-3 text-white lg:sticky lg:top-[150px]">
          <div className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
            <span className="text-[12px] font-bold">پنل مدیریت</span>
            <span className="chip bg-yellow/20 text-[9px] text-yellow">Admin</span>
          </div>
          <nav className="space-y-0.5">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <Icon size={15} /> {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 space-y-0.5 border-t border-white/10 pt-2">
            <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] text-white/70 hover:bg-white/10 hover:text-white">
              <BookOpen size={14} /> مشاهده فروشگاه
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="w-full rounded-xl px-3 py-2 text-right text-[12px] text-white/70 hover:bg-white/10 hover:text-white">
                خروج از حساب
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3">
            <Logo />
            <span className="text-[11px] text-muted">{user.name}</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
