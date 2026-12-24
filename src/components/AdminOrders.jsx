'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { money, toFa } from '@/lib/format';

const STATUSES = [
  { value: 'pending', label: 'در انتظار پرداخت' },
  { value: 'paid', label: 'پرداخت شده' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

export default function AdminOrders({ orders }) {
  const router = useRouter();
  const [rows, setRows] = useState(orders);
  const [message, setMessage] = useState('');

  const changeStatus = async (id, status) => {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      setRows((current) => current.map((row) => (row.id === id ? { ...row, status } : row)));
      setMessage('وضعیت سفارش به‌روزرسانی شد');
      router.refresh();
    } else {
      setMessage('به‌روزرسانی وضعیت ناموفق بود');
    }
  };

  if (rows.length === 0) {
    return (
      <section className="card p-6 text-center text-xs text-muted">
        هنوز سفارشی ثبت نشده است. سفارش‌های جدید در این بخش نمایش داده می‌شوند.
      </section>
    );
  }

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-ink">سفارش‌های اخیر</h2>
        {message ? <span className="text-[11px] font-bold text-emerald-600">{message}</span> : null}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[680px] text-right text-xs">
          <thead className="text-[11px] text-muted">
            <tr className="border-b border-slate-100">
              <th className="py-2 font-bold">سفارش</th>
              <th className="py-2 font-bold">مشتری</th>
              <th className="py-2 font-bold">مبلغ</th>
              <th className="py-2 font-bold">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-50">
                <td className="py-2.5 font-bold text-ink">#{toFa(row.id)}</td>
                <td className="py-2.5">
                  <span className="font-bold text-ink">{row.customer_name}</span>
                  <span className="ms-2 text-[10px] text-muted" dir="ltr">
                    {row.phone}
                  </span>
                </td>
                <td className="py-2.5 font-bold text-navy">{money(row.total)}</td>
                <td className="py-2.5">
                  <select
                    value={row.status}
                    onChange={(event) => changeStatus(row.id, event.target.value)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold"
                  >
                    {STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
