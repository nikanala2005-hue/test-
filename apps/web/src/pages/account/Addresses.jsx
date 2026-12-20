import { useCallback, useEffect, useState } from 'react';
import { MapPin, Plus, Trash2, Loader2, Star, RefreshCw } from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { toFa, PROVINCES } from '../../lib/format';

const PHONE_RE = /^09\d{9}$/;
const POSTAL_RE = /^\d{10}$/;

const EMPTY_FORM = {
  title: '',
  recipient: '',
  phone: '',
  province: '',
  city: '',
  address: '',
  postalCode: '',
  isDefault: false,
};

function AddressCard({ address, onDelete, busy }) {
  return (
    <div className="acc-addr-card">
      <div className="acc-addr-head">
        <strong>{address.recipient}</strong>
        {address.is_default ? <span className="badge badge--success">پیش‌فرض</span> : null}
        <span className="acc-addr-title">{address.title}</span>
      </div>
      <div className="acc-addr-lines">
        <span dir="ltr" style={{ textAlign: 'right' }}>
          {toFa(address.phone)}
        </span>
        <span>
          {address.province}
          {address.city ? `، ${address.city}` : ''}
        </span>
        <span>{address.address}</span>
      </div>
      <div className="acc-addr-foot">
        <span className="acc-addr-postal">
          {address.postal_code ? `کد پستی: ${toFa(address.postal_code)}` : 'کد پستی ثبت نشده'}
        </span>
        <button type="button" className="acc-cell-remove" onClick={() => onDelete(address)} disabled={busy}>
          <Trash2 size={13} />
          حذف
        </button>
      </div>
    </div>
  );
}

export default function AccountAddresses() {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/addresses');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'دریافت آدرس‌ها ناموفق بود.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'عنوان آدرس را وارد کنید (مثلاً خانه یا محل کار).';
    if (!form.recipient.trim()) next.recipient = 'نام گیرنده را وارد کنید.';
    if (!form.phone.trim()) next.phone = 'شماره موبایل گیرنده را وارد کنید.';
    else if (!PHONE_RE.test(form.phone.trim())) next.phone = 'شماره موبایل باید با ۰۹ شروع شده و ۱۱ رقم باشد.';
    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (!form.city.trim()) next.city = 'شهر را وارد کنید.';
    if (!form.address.trim()) next.address = 'نشانی کامل را وارد کنید.';
    else if (form.address.trim().length < 10) next.address = 'نشانی باید حداقل ۱۰ حرف باشد.';
    if (form.postalCode && !POSTAL_RE.test(form.postalCode.trim()))
      next.postalCode = 'کد پستی باید دقیقاً ۱۰ رقم باشد.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = await api.post('/addresses', {
        title: form.title.trim(),
        recipient: form.recipient.trim(),
        phone: form.phone.trim(),
        province: form.province,
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
        isDefault: form.isDefault,
      });
      setItems((prev) => [...(prev || []), data.item]);
      setForm(EMPTY_FORM);
      setErrors({});
      toast.success('آدرس جدید ذخیره شد.');
    } catch (err) {
      toast.error(err.message || 'ذخیره آدرس ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (address) => {
    const ok = window.confirm(`آدرس «${address.title || address.city}» حذف شود؟`);
    if (!ok) return;
    setDeletingId(address.id);
    try {
      await api.del(`/addresses/${address.id}`);
      setItems((prev) => (prev || []).filter((a) => a.id !== address.id));
      toast.success('آدرس حذف شد.');
    } catch (err) {
      toast.error(err.message || 'حذف آدرس ناموفق بود.');
    } finally {
      setDeletingId(null);
    }
  };

  const list = items || [];

  return (
    <>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">آدرس‌های من</h2>
            <p className="panel-sub">آدرس‌های ذخیره‌شده برای ارسال سریع‌تر سفارش‌ها.</p>
          </div>
          <div className="acc-head-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin' : undefined} />
              به‌روزرسانی
            </button>
          </div>
        </div>

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-hidden="true">
            {[0, 1].map((i) => (
              <div className="skeleton" key={i} style={{ height: 96, borderRadius: 12 }} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && list.length === 0 && (
          <div className="empty">
            <MapPin size={32} />
            <h3>هنوز آدرسی ثبت نکرده‌اید</h3>
            <p>اولین آدرس خود را از فرم زیر اضافه کنید تا در فرآیند خرید در دسترس باشد.</p>
          </div>
        )}

        {!loading && !error && list.length > 0 && (
          <div className="acc-addr-grid">
            {list.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                onDelete={handleDelete}
                busy={deletingId === address.id}
              />
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">افزودن آدرس جدید</h2>
            <p className="panel-sub">اطلاعات گیرنده و نشانی را با دقت وارد کنید.</p>
          </div>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="ad-title">
                عنوان آدرس <span className="req">*</span>
              </label>
              <input
                id="ad-title"
                className="input"
                value={form.title}
                onChange={setField('title')}
                placeholder="مثلاً خانه"
                disabled={saving}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-recipient">
                نام گیرنده <span className="req">*</span>
              </label>
              <input
                id="ad-recipient"
                className="input"
                value={form.recipient}
                onChange={setField('recipient')}
                placeholder="نام و نام خانوادگی"
                disabled={saving}
              />
              {errors.recipient && <span className="field-error">{errors.recipient}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-phone">
                شماره موبایل <span className="req">*</span>
              </label>
              <input
                id="ad-phone"
                className="input"
                inputMode="tel"
                dir="ltr"
                value={form.phone}
                onChange={setField('phone')}
                placeholder="09xxxxxxxxx"
                disabled={saving}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-province">
                استان <span className="req">*</span>
              </label>
              <select id="ad-province" className="select" value={form.province} onChange={setField('province')} disabled={saving}>
                <option value="">انتخاب استان…</option>
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
              {errors.province && <span className="field-error">{errors.province}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-city">
                شهر <span className="req">*</span>
              </label>
              <input
                id="ad-city"
                className="input"
                value={form.city}
                onChange={setField('city')}
                placeholder="مثلاً تهران"
                disabled={saving}
              />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </div>
            <div className="field">
              <label htmlFor="ad-postal">کد پستی</label>
              <input
                id="ad-postal"
                className="input"
                inputMode="numeric"
                dir="ltr"
                value={form.postalCode}
                onChange={setField('postalCode')}
                placeholder="۱۰ رقم"
                disabled={saving}
              />
              {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
            </div>
            <div className="field full">
              <label htmlFor="ad-address">
                نشانی کامل <span className="req">*</span>
              </label>
              <textarea
                id="ad-address"
                className="textarea"
                value={form.address}
                onChange={setField('address')}
                placeholder="خیابان، کوچه، پلاک و واحد"
                disabled={saving}
              />
              {errors.address && <span className="field-error">{errors.address}</span>}
            </div>
            <div className="field full">
              <label className="check" htmlFor="ad-default">
                <input
                  id="ad-default"
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={setField('isDefault')}
                  disabled={saving}
                />
                <span>
                  <Star size={13} style={{ verticalAlign: -2, color: 'var(--red)' }} /> این آدرس را به‌عنوان آدرس
                  پیش‌فرض ثبت کنم.
                </span>
              </label>
            </div>
          </div>
          <div className="acc-form-foot">
            <span className="muted" style={{ fontSize: 11.5 }}>
              فیلدهای ستاره‌دار الزامی هستند.
            </span>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 className="spin" size={16} /> : <Plus size={16} />}
              {saving ? 'در حال ذخیره…' : 'افزودن آدرس'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
