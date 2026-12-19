import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Store } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { AdminNav, LogoutButton } from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect('/account/login?next=/admin');

  return (
    <div className="min-h-screen bg-cream-50 lg:flex lg:h-screen lg:overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        {/* نوار بالا */}
        <header className="sticky top-0 z-20 border-b border-line bg-white px-5 py-3.5 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <p className="text-[13px] font-medium text-ink">{admin.name}</p>
              <span className="hidden text-[11px] text-muted sm:inline">{admin.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="link-underline flex items-center gap-1.5 text-[12px] text-ink hover:text-ink-700"
              >
                <Store size={13} />
                بازگشت به فروشگاه
              </Link>
              <LogoutButton />
            </div>
          </div>
        </header>

        <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
          {/* سایدبار تیره — در موبایل به نوار افقی قابل پیمایش تبدیل می‌شود */}
          <aside className="flex bg-ink-900 lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
            <div className="hidden border-b border-ink-700 px-6 py-6 lg:block">
              <p className="font-display text-[26px] tracking-wide text-cream-100">MAJORI</p>
              <p className="mt-1.5 text-[10px] font-medium text-cream-400" style={{ letterSpacing: '0.28em' }}>
                پنل مدیریت
              </p>
            </div>
            <AdminNav />
          </aside>

          <main className="min-w-0 flex-1 px-5 py-8 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}