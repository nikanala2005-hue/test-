import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AccountShell } from '@/components/account/AccountShell';
import { ProfileForm } from '@/components/account/ProfileForm';
import { formatPrice, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حساب کاربری' };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login?next=/account');

  const [orders, wishlistCount] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, select: { total: true, paymentStatus: true } }),
    prisma.wishlistItem.count({ where: { userId: user.id } }),
  ]);

  const spent = orders.filter((o) => o.paymentStatus === 'PAID').reduce((sum, o) => sum + o.total, 0);

  return (
    <AccountShell title="اطلاعات حساب" active="/account" userName={user.name}>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-line p-5">
          <p className="text-[11px] text-muted">تعداد سفارش‌ها</p>
          <p className="mt-2 text-[20px] font-semibold text-ink">{toFa(orders.length)}</p>
        </div>
        <div className="border border-line p-5">
          <p className="text-[11px] text-muted">مجموع خرید</p>
          <p className="mt-2 text-[16px] font-semibold text-ink">{formatPrice(spent)}</p>
        </div>
        <div className="border border-line p-5">
          <p className="text-[11px] text-muted">علاقه‌مندی‌ها</p>
          <p className="mt-2 text-[20px] font-semibold text-ink">{toFa(wishlistCount)}</p>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-[14px] font-semibold text-ink">ویرایش اطلاعات</h2>
        <ProfileForm name={user.name} phone={user.phone || ''} email={user.email} />
      </div>
    </AccountShell>
  );
}
