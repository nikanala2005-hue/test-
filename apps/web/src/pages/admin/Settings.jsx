import { useCallback, useEffect, useState } from 'react';
import { Settings as SettingsIcon, RefreshCw, AlertTriangle, Loader2, Save, Store, Truck, Share2, Megaphone } from 'lucide-react';
import { api } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const DEFAULTS = {
  store_name: '',
  tagline: '',
  phone: '',
  mobile: '',
  email: '',
  address: '',
  work_hours: '',
  free_shipping_threshold: '',
  shipping_cost: '',
  express_shipping_cost: '',
  instagram: '',
  telegram: '',
  whatsapp: '',
  announcement: ['', '', ''],
};

function Section({ icon: Icon, title, sub, children }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <div className="panel-title">
            <Icon size={16} style={{ verticalAlign: '-3px', color: 'var(--red)' }} /> {title}
          </div>
          {sub && <div className="panel-sub">{sub}</div>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AdminSettings() {
  const { toast } = useToast();
  const [form, setForm] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/settings');
      const s = data.settings || {};
      const announcement = Array.isArray(s.announcement) ? s.announcement : [];
      setForm({
        store_name: s.store_name ?? '',
        tagline: s.tagline ?? '',
        phone: s.phone ?? '',
        mobile: s.mobile ?? '',
        email: s.email ?? '',
        address: s.address ?? '',
        work_hours: s.work_hours ?? '',
        free_shipping_threshold: s.free_shipping_threshold ?? '',
        shipping_cost: s.shipping_cost ?? '',
        express_shipping_cost: s.express_shipping_cost ?? '',
        instagram: s.instagram ?? '',
        telegram: s.telegram ?? '',
        whatsapp: s.whatsapp ?? '',
        announcement: [0, 1, 2].map((i) => announcement[i] ?? ''),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setAnnouncement = (i) => (e) =>
    setForm((f) => ({ ...f, announcement: f.announcement.map((a, idx) => (idx === i ? e.target.value : a)) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      store_name: form.store_name.trim(),
      tagline: form.tagline.trim(),
      phone: form.phone.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      work_hours: form.work_hours.trim(),
      free_shipping_threshold: Number(form.free_shipping_threshold) || 0,
      shipping_cost: Number(form.shipping_cost) || 0,
      express_shipping_cost: Number(form.express_shipping_cost) || 0,
      instagram: form.instagram.trim(),
      telegram: form.telegram.trim(),
      whatsapp: form.whatsapp.trim(),
      announcement: form.announcement.map((a) => a.trim()),
    };
    setSaving(true);
    try {
      await api.put('/admin/settings', { settings: payload });
      toast.success('تنظیمات فروشگاه با موفقیت ذخیره شد.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <SettingsIcon size={20} /> تنظیمات فروشگاه
          </h1>
          <p>اطلاعات تماس، هزینه‌های ارسال و متن‌های اطلاع‌رسانی</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading || saving}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> بازخوانی
        </button>
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          <button type="button" className="btn btn--sm btn--ghost" style={{ marginInlineStart: 8 }} onClick={load}>
            تلاش مجدد
          </button>
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 6 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 5}%` }} />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Section icon={Store} title="اطلاعات فروشگاه" sub="نمایش داده‌شده در هدر، فوتر و صفحات فروشگاه">
            <div className="form-grid">
              <div className="field">
                <label>نام فروشگاه</label>
                <input className="input" value={form.store_name} onChange={set('store_name')} />
              </div>
              <div className="field">
                <label>شعار فروشگاه</label>
                <input className="input" value={form.tagline} onChange={set('tagline')} />
              </div>
              <div className="field">
                <label>تلفن ثابت</label>
                <input className="input" dir="ltr" value={form.phone} onChange={set('phone')} placeholder="021-XXXXXXXX" />
              </div>
              <div className="field">
                <label>موبایل</label>
                <input className="input" dir="ltr" value={form.mobile} onChange={set('mobile')} placeholder="0912XXXXXXX" />
              </div>
              <div className="field">
                <label>ایمیل</label>
                <input className="input" dir="ltr" type="email" value={form.email} onChange={set('email')} />
              </div>
              <div className="field">
                <label>ساعات کاری</label>
                <input className="input" value={form.work_hours} onChange={set('work_hours')} placeholder="شنبه تا پنجشنبه ۹ تا ۱۸" />
              </div>
              <div className="field full">
                <label>نشانی</label>
                <textarea className="textarea" rows={2} value={form.address} onChange={set('address')} />
              </div>
            </div>
          </Section>

          <Section icon={Truck} title="هزینه‌های ارسال" sub="مبالغ به تومان — برای ارسال رایگان، مقدار آستانه را تنظیم کنید">
            <div className="form-grid">
              <div className="field">
                <label>سقف ارسال رایگان (سبد خرید بیشتر از)</label>
                <input className="input" type="number" min="0" value={form.free_shipping_threshold} onChange={set('free_shipping_threshold')} />
                <span className="field-error" style={{ color: 'var(--muted)' }}>
                  {Number(form.free_shipping_threshold) > 0 ? `سبد بالای ${formatNumber(form.free_shipping_threshold)} تومان ارسال رایگان دارد.` : 'ارسال رایگان غیرفعال است.'}
                </span>
              </div>
              <div className="field">
                <label>هزینه ارسال استاندارد</label>
                <input className="input" type="number" min="0" value={form.shipping_cost} onChange={set('shipping_cost')} />
              </div>
              <div className="field">
                <label>هزینه ارسال سریع</label>
                <input className="input" type="number" min="0" value={form.express_shipping_cost} onChange={set('express_shipping_cost')} />
              </div>
            </div>
          </Section>

          <Section icon={Share2} title="شبکه‌های اجتماعی" sub="نشانی یا شناسه حساب‌های فروشگاه">
            <div className="form-grid">
              <div className="field">
                <label>اینستاگرام</label>
                <input className="input" dir="ltr" value={form.instagram} onChange={set('instagram')} placeholder="https://instagram.com/…" />
              </div>
              <div className="field">
                <label>تلگرام</label>
                <input className="input" dir="ltr" value={form.telegram} onChange={set('telegram')} placeholder="https://t.me/…" />
              </div>
              <div className="field">
                <label>واتساپ</label>
                <input className="input" dir="ltr" value={form.whatsapp} onChange={set('whatsapp')} placeholder="https://wa.me/9891…" />
              </div>
            </div>
          </Section>

          <Section icon={Megaphone} title="نوار اطلاع‌رسانی" sub="سه پیام که به صورت چرخشی بالای صفحه نمایش داده می‌شوند">
            <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              {[0, 1, 2].map((i) => (
                <div className="field" key={i}>
                  <label>پیام {['اول', 'دوم', 'سوم'][i]}</label>
                  <input className="input" value={form.announcement[i]} onChange={setAnnouncement(i)} placeholder="مثلاً ارسال رایگان برای خریدهای بالای ۵۰۰ هزار تومان" />
                </div>
              ))}
            </div>
          </Section>

          <div className="adm-form-foot" style={{ marginTop: 0 }}>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />} ذخیره تنظیمات
            </button>
          </div>
        </form>
      )}
    </>
  );
}
