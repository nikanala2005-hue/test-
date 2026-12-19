import { prisma } from '@/lib/prisma';
import { formatDateTime, formatNumber } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminSubscribersPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow">بازاریابی</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">خبرنامه</h1>
      <p className="mt-1.5 text-[12px] text-muted">
        {formatNumber(subscribers.length)} مشترک — جدیدترین‌ها در بالا.
      </p>

      <div className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[420px] text-right text-[13px]">
          <thead>
            <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
              <th className="px-4 py-3 font-medium">ایمیل</th>
              <th className="px-4 py-3 font-medium">تاریخ عضویت</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-4 py-10 text-center text-[12px] text-muted">
                  هنوز مشترکی ثبت نشده است.
                </td>
              </tr>
            ) : (
              subscribers.map((sub) => (
                <tr key={sub.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3 text-ink" dir="ltr">
                    {sub.email}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted whitespace-nowrap">
                    {formatDateTime(sub.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}