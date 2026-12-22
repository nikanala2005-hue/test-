import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatDate, formatNumber, formatPrice, toPersianDigits } from '../../lib/format.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

export default function AdminMarketing() {
  useDocumentTitle('بازاریابی');
  const { push } = useToast();
  const [tab, setTab] = useState('coupons');
  const [coupons, setCoupons] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ code: '', kind: 'percent', value: '', minSubtotal: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [couponList, newsletter] = await Promise.all([api('/admin/coupons'), api('/admin/newsletter')]);
      setCoupons(couponList);
      setSubscribers(newsletter);
    } catch (err) {
      push({ title: 'خطا در دریافت اطلاعات', description: err.message, variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createCoupon = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api('/admin/coupons', {
        method: 'POST',
        body: {
          code: form.code,
          kind: form.kind,
          value: Number(form.value),
          minSubtotal: Number(form.minSubtotal) || 0,
        },
      });
      setForm({ code: '', kind: 'percent', value: '', minSubtotal: '' });
      push({ title: 'کد تخفیف ایجاد شد' });
      load();
    } catch (err) {
      push({ title: 'ایجاد کد انجام نشد', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    try {
      const updated = await api(`/admin/coupons/${coupon.id}`, {
        method: 'PUT',
        body: { active: !coupon.active },
      });
      setCoupons((prev) => prev.map((item) => (item.id === coupon.id ? updated : item)));
    } catch (err) {
      push({ title: 'تغییر وضعیت انجام نشد', description: err.message, variant: 'error' });
    }
  };

  const removeCoupon = async (coupon) => {
    if (!window.confirm(`کد «${coupon.code}» حذف شود؟`)) return;
    try {
      await api(`/admin/coupons/${coupon.id}`, { method: 'DELETE' });
      setCoupons((prev) => prev.filter((item) => item.id !== coupon.id));
      push({ title: 'کد تخفیف حذف شد' });
    } catch (err) {
      push({ title: 'حذف انجام نشد', description: err.message, variant: 'error' });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[17px] font-extrabold text-ink">بازاریابی</h1>
        <p className="text-[11px] text-muted">کدهای تخفیف و مشترکان خبرنامه را مدیریت کنید.</p>
      </div>

      <div className="flex gap-1 rounded-[6px] bg-white p-1 ring-1 ring-line sm:w-fit">
        {[
          { key: 'coupons', label: 'کدهای تخفیف' },
          { key: 'newsletter', label: 'مشترکان خبرنامه' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`flex-1 rounded-[5px] px-4 py-2 text-[12px] font-medium transition-colors sm:flex-none ${
              tab === item.key ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'coupons' ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="space-y-3">
            {loading ? (
              <Skeleton className="h-40 w-full rounded-xl" />
            ) : coupons.length ? (
              <div className="overflow-hidden rounded-xl border border-line bg-white">
                <table className="w-full text-right">
                  <thead className="bg-offwhite text-[11px] text-muted">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">کد</th>
                      <th className="px-3 py-2.5 font-medium">تخفیف</th>
                      <th className="hidden px-3 py-2.5 font-medium sm:table-cell">حداقل خرید</th>
                      <th className="hidden px-3 py-2.5 font-medium md:table-cell">استفاده</th>
                      <th className="px-3 py-2.5 font-medium">وضعیت</th>
                      <th className="px-3 py-2.5 font-medium" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-[12px]">
                    {coupons.map((coupon) => (
                      <tr key={coupon.id}>
                        <td className="px-3 py-2.5 font-bold text-ink" dir="ltr">
                          {coupon.code}
                        </td>
                        <td className="px-3 py-2.5">
                          {coupon.kind === 'percent' ? `${toPersianDigits(coupon.value)}٪` : formatPrice(coupon.value)}
                        </td>
                        <td className="hidden px-3 py-2.5 text-muted sm:table-cell">
                          {coupon.min_subtotal ? formatPrice(coupon.min_subtotal) : '—'}
                        </td>
                        <td className="hidden px-3 py-2.5 text-muted md:table-cell">
                          {toPersianDigits(coupon.used)}
                        </td>
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() => toggleCoupon(coupon)}
                            className={`rounded-full px-2 py-0.5 text-[10.5px] ${
                              coupon.active ? 'bg-lime/20 text-lime-dark' : 'bg-offwhite text-muted'
                            }`}
                          >
                            {coupon.active ? 'فعال' : 'غیرفعال'}
                          </button>
                        </td>
                        <td className="px-3 py-2.5 text-left">
                          <button
                            type="button"
                            onClick={() => removeCoupon(coupon)}
                            aria-label={`حذف ${coupon.code}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-muted hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center text-[12.5px] text-muted">
                کد تخفیفی ثبت نشده است.
              </div>
            )}
          </div>

          <form onSubmit={createCoupon} className="h-fit rounded-xl border border-line bg-white p-4">
            <h2 className="mb-3 text-[13px] font-bold text-ink">کد تخفیف جدید</h2>
            <div className="space-y-2.5">
              <div>
                <label className="label" htmlFor="code">
                  کد
                </label>
                <input
                  id="code"
                  className="field"
                  dir="ltr"
                  value={form.code}
                  onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))}
                  placeholder="SUMMER20"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="kind">
                  نوع تخفیف
                </label>
                <select
                  id="kind"
                  className="field"
                  value={form.kind}
                  onChange={(event) => setForm((prev) => ({ ...prev, kind: event.target.value }))}
                >
                  <option value="percent">درصدی</option>
                  <option value="fixed">مبلغ ثابت (تومان)</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="value">
                  مقدار
                </label>
                <input
                  id="value"
                  className="field"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.value}
                  onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="min">
                  حداقل مبلغ خرید (اختیاری)
                </label>
                <input
                  id="min"
                  className="field"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.minSubtotal}
                  onChange={(event) => setForm((prev) => ({ ...prev, minSubtotal: event.target.value }))}
                />
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? 'در حال ذخیره…' : 'ایجاد کد'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3">
            <p className="text-[12px] text-muted">
              تعداد مشترکان: <b className="text-ink">{formatNumber(subscribers.length)}</b>
            </p>
          </div>
          {loading ? (
            <Skeleton className="h-40 w-full rounded-xl" />
          ) : subscribers.length ? (
            <div className="overflow-hidden rounded-xl border border-line bg-white">
              <table className="w-full text-right">
                <thead className="bg-offwhite text-[11px] text-muted">
                  <tr>
                    <th className="px-3 py-2.5 font-medium">ایمیل</th>
                    <th className="px-3 py-2.5 font-medium">تاریخ عضویت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-[12px]">
                  {subscribers.map((subscriber) => (
                    <tr key={subscriber.id}>
                      <td className="px-3 py-2.5 text-ink" dir="ltr">
                        {subscriber.email}
                      </td>
                      <td className="px-3 py-2.5 text-muted">{formatDate(subscriber.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-white px-6 py-10 text-center text-[12.5px] text-muted">
              هنوز کسی در خبرنامه عضو نشده است.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
