import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatDate, formatPrice, toPersianDigits } from '../../lib/format.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

const statuses = [
  { value: '', label: 'همه' },
  { value: 'pending', label: 'در انتظار تأیید' },
  { value: 'confirmed', label: 'تأیید شده' },
  { value: 'processing', label: 'در حال آماده‌سازی' },
  { value: 'shipped', label: 'ارسال شده' },
  { value: 'delivered', label: 'تحویل شده' },
  { value: 'cancelled', label: 'لغو شده' },
];

const badge = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-indigo-50 text-indigo-700',
  shipped: 'bg-violet-50 text-violet-700',
  delivered: 'bg-lime/20 text-lime-dark',
  cancelled: 'bg-red-50 text-red-600',
};

export default function AdminOrders() {
  useDocumentTitle('مدیریت سفارش‌ها');
  const { push } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [term, setTerm] = useState('');
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ status: '', trackingCode: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api(`/admin/orders?status=${status}&q=${encodeURIComponent(term)}`);
      setOrders(data);
    } catch (err) {
      push({ title: 'خطا در دریافت سفارش‌ها', description: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, term]);

  const openOrder = (order) => {
    setActive(order);
    setForm({ status: order.status, trackingCode: order.trackingCode || '' });
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api(`/admin/orders/${active.id}`, { method: 'PUT', body: form });
      setOrders((prev) => prev.map((order) => (order.id === updated.id ? updated : order)));
      setActive(updated);
      push({ title: 'سفارش به‌روزرسانی شد', description: `${updated.number} · ${updated.statusLabel}` });
    } catch (err) {
      push({ title: 'ذخیره انجام نشد', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[17px] font-extrabold text-ink">سفارش‌ها</h1>
        <p className="text-[11px] text-muted">وضعیت سفارش‌ها را تأیید، ارسال یا لغو کنید.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {statuses.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatus(item.value)}
            className={`rounded-full px-3 py-1.5 text-[11.5px] transition-colors ${
              status === item.value ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-line hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
        <div className="ms-auto flex items-center gap-2 rounded-[6px] border border-line bg-white px-3">
          <Search className="h-3.5 w-3.5 text-muted" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="شماره سفارش، نام یا موبایل"
            aria-label="جستجوی سفارش"
            className="w-52 bg-transparent py-2 text-[12px] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : orders.length ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-right">
            <thead className="bg-offwhite text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">شماره</th>
                <th className="px-3 py-2.5 font-medium">مشتری</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">تاریخ</th>
                <th className="px-3 py-2.5 font-medium">مبلغ</th>
                <th className="px-3 py-2.5 font-medium">وضعیت</th>
                <th className="px-3 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => (
                <tr key={order.id} className="text-[12px]">
                  <td className="px-3 py-2.5 font-semibold text-ink">{order.number}</td>
                  <td className="px-3 py-2.5">
                    <p className="text-ink">{order.fullName}</p>
                    <p className="text-[10.5px] text-muted">{order.phone}</p>
                  </td>
                  <td className="hidden px-3 py-2.5 text-muted sm:table-cell">{formatDate(order.createdAt)}</td>
                  <td className="px-3 py-2.5 font-semibold text-ink">{formatPrice(order.total)}</td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] ${badge[order.status] || 'bg-offwhite'}`}>
                      {order.statusLabel}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-left">
                    <button
                      type="button"
                      onClick={() => openOrder(order)}
                      className="text-[11.5px] font-medium text-ink underline underline-offset-4"
                    >
                      جزئیات
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center text-[12.5px] text-muted">
          سفارشی با این فیلترها پیدا نشد.
        </div>
      )}

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active ? `سفارش ${active.number}` : ''}>
        {active ? (
          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-offwhite p-3">
                <p className="text-[11px] text-muted">مشتری</p>
                <p className="mt-1 text-[12.5px] font-semibold text-ink">{active.fullName}</p>
                <p className="text-[11px] text-muted">{active.phone}</p>
                {active.email ? <p className="text-[11px] text-muted">{active.email}</p> : null}
              </div>
              <div className="rounded-lg bg-offwhite p-3">
                <p className="text-[11px] text-muted">آدرس</p>
                <p className="mt-1 text-[11.5px] leading-6 text-ink">
                  {active.province}، {active.city}، {active.address}
                  {active.postalCode ? ` — کد پستی ${active.postalCode}` : ''}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-line">
              <table className="w-full text-right text-[11.5px]">
                <thead className="bg-offwhite text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">محصول</th>
                    <th className="px-3 py-2 font-medium">سایز / رنگ</th>
                    <th className="px-3 py-2 font-medium">تعداد</th>
                    <th className="px-3 py-2 font-medium">مبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {active.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2">{item.name}</td>
                      <td className="px-3 py-2 text-muted">
                        {item.size} / {item.color}
                      </td>
                      <td className="px-3 py-2">{toPersianDigits(item.qty)}</td>
                      <td className="px-3 py-2 font-semibold">{formatPrice(item.unitPrice * item.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-1 text-[12px]">
              <div className="flex justify-between text-muted">
                <span>جمع کالاها</span>
                <span>{formatPrice(active.subtotal)}</span>
              </div>
              {active.discount ? (
                <div className="flex justify-between text-muted">
                  <span>تخفیف {active.couponCode ? `(${active.couponCode})` : ''}</span>
                  <span>−{formatPrice(active.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-muted">
                <span>ارسال</span>
                <span>{active.shipping ? formatPrice(active.shipping) : 'رایگان'}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-1.5 font-extrabold text-ink">
                <span>مبلغ نهایی</span>
                <span>{formatPrice(active.total)}</span>
              </div>
            </div>

            <div className="grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="order-status">
                  وضعیت سفارش
                </label>
                <select
                  id="order-status"
                  className="field"
                  value={form.status}
                  onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                >
                  {statuses
                    .filter((item) => item.value)
                    .map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tracking">
                  کد رهگیری پستی
                </label>
                <input
                  id="tracking"
                  className="field"
                  dir="ltr"
                  value={form.trackingCode}
                  onChange={(event) => setForm((prev) => ({ ...prev, trackingCode: event.target.value }))}
                  placeholder="IR-123456"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActive(null)} className="btn-outline">
                بستن
              </button>
              <button type="button" onClick={save} disabled={saving} className="btn-primary">
                {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
