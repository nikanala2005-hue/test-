'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { cn } from '@/lib/utils';

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

const PAYMENT_STATUSES = ['UNPAID', 'PAID', 'REFUNDED'] as const;

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'در انتظار پرداخت',
  CONFIRMED: 'تأیید شده',
  PROCESSING: 'در حال آماده‌سازی',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
};

const PAYMENT_LABELS: Record<string, string> = {
  UNPAID: 'پرداخت نشده',
  PAID: 'پرداخت شده',
  REFUNDED: 'بازگشت وجه',
};

export function OrderStatusForm({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextPayment, setNextPayment] = useState(paymentStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    setOk(false);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, paymentStatus: nextPayment }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'ذخیره وضعیت ناموفق بود.');
      setOk(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره وضعیت ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="label" htmlFor="osf-status">وضعیت سفارش</label>
        <select
          id="osf-status"
          className="field"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value)}
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="osf-payment">وضعیت پرداخت</label>
        <select
          id="osf-payment"
          className="field"
          value={nextPayment}
          onChange={(e) => setNextPayment(e.target.value)}
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PAYMENT_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p className="border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>
      ) : null}
      {ok ? (
        <p className="border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          وضعیت سفارش با موفقیت ذخیره شد.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={saving}
        className={cn('btn-primary w-full', saving && 'opacity-70')}
      >
        {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        {saving ? 'در حال ذخیره…' : 'ذخیره وضعیت'}
      </button>
    </form>
  );
}