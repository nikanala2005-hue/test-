import { useEffect, useState } from 'react';
import { MapPin, Plus, Star, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { toEnglishDigits, toPersianDigits } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { AlertBox, FieldError } from '../Login.jsx';

export const PROVINCES = [
  'آذربایجان شرقی',
  'آذربایجان غربی',
  'اردبیل',
  'اصفهان',
  'البرز',
  'ایلام',
  'بوشهر',
  'تهران',
  'چهارمحال و بختیاری',
  'خراسان جنوبی',
  'خراسان رضوی',
  'خراسان شمالی',
  'خوزستان',
  'زنجان',
  'سمنان',
  'سیستان و بلوچستان',
  'فارس',
  'قزوین',
  'قم',
  'کردستان',
  'کرمان',
  'کرمانشاه',
  'کهگیلویه و بویراحمد',
  'گلستان',
  'گیلان',
  'لرستان',
  'مازندران',
  'مرکزی',
  'هرمزگان',
  'همدان',
  'یزد',
];

const EMPTY_FORM = {
  label: '',
  fullName: '',
  phone: '',
  province: '',
  city: '',
  address: '',
  postalCode: '',
  isDefault: false,
};

export default function Addresses() {
  useDocumentTitle('آدرس‌های من');
  const { push } = useToast();

  const [addresses, setAddresses] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    api('/account/addresses')
      .then((data) => {
        setAddresses(Array.isArray(data) ? data : []);
        setLoadError('');
      })
      .catch((err) => setLoadError(err.message || 'خطا در دریافت آدرس‌ها.'));

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm({ ...form, [key]: value });
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) next.fullName = 'نام گیرنده را کامل وارد کنید.';
    const phoneDigits = toEnglishDigits(form.phone).replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) next.phone = 'شماره موبایل باید ۱۰ یا ۱۱ رقم باشد.';
    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (!form.city.trim()) next.city = 'شهر را وارد کنید.';
    if (form.address.trim().length < 10) next.address = 'نشانی کامل را وارد کنید.';
    if (form.postalCode && toEnglishDigits(form.postalCode).replace(/\D/g, '').length !== 10)
      next.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    if (!validate()) return;
    setSaving(true);
    try {
      await api('/account/addresses', {
        method: 'POST',
        body: {
          label: form.label.trim() || 'آدرس',
          fullName: form.fullName.trim(),
          phone: toEnglishDigits(form.phone).replace(/\D/g, ''),
          province: form.province,
          city: form.city.trim(),
          address: form.address.trim(),
          postalCode: form.postalCode ? toEnglishDigits(form.postalCode).replace(/\D/g, '') : '',
          isDefault: form.isDefault,
        },
      });
      setForm(EMPTY_FORM);
      setErrors({});
      setFormOpen(false);
      await load();
      push({ title: 'آدرس اضافه شد', description: 'آدرس جدید با موفقیت ذخیره شد.', variant: 'success' });
    } catch (err) {
      setApiError(err.message || 'خطا در ذخیره آدرس.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    setDeleting(true);
    try {
      await api(`/account/addresses/${id}`, { method: 'DELETE' });
      setAddresses((prev) => (prev || []).filter((a) => a.id !== id));
      setDeleteId(null);
      push({ title: 'آدرس حذف شد', variant: 'info' });
    } catch (err) {
      push({ title: 'خطا در حذف آدرس', description: err.message || 'دوباره تلاش کنید.', variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  if (loadError && !addresses) {
    return <EmptyState icon={MapPin} title="خطا در دریافت آدرس‌ها" description={loadError} />;
  }

  if (!addresses) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Skeleton key={index} className="h-44" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold text-ink">
          آدرس‌ها <span className="text-[12px] font-normal text-muted">({toPersianDigits(addresses.length)})</span>
        </h2>
        <button type="button" onClick={() => setFormOpen((v) => !v)} className="btn-outline !px-4 !py-2 text-[12px]">
          <Plus className="h-4 w-4" strokeWidth={1.8} />
          افزودن آدرس جدید
        </button>
      </div>

      {!addresses.length && !formOpen ? (
        <EmptyState
          icon={MapPin}
          title="هنوز آدرسی ثبت نکرده‌اید"
          description="برای سفارش‌های بعدی، یک آدرس ذخیره کنید تا فرایند خرید سریع‌تر شود."
          action={
            <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" strokeWidth={1.8} />
              افزودن آدرس جدید
            </button>
          }
        />
      ) : null}

      {addresses.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <article key={address.id} className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[13.5px] font-bold text-ink">{address.label || 'آدرس'}</h3>
                {address.is_default ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-lime/50 bg-lime-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-lime-dark">
                    <Star className="h-3 w-3 fill-current" strokeWidth={1.8} />
                    پیش‌فرض
                  </span>
                ) : null}
              </div>
              <dl className="mt-3 space-y-1.5 text-[12.5px] leading-6">
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted">گیرنده</dt>
                  <dd className="text-left text-ink">{address.full_name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted">تماس</dt>
                  <dd dir="ltr" className="text-left text-ink">
                    {toPersianDigits(address.phone)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted">نشانی</dt>
                  <dd className="text-left leading-6 text-ink">
                    {address.province}، {address.city}، {address.address}
                  </dd>
                </div>
                {address.postal_code ? (
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">کد پستی</dt>
                    <dd dir="ltr" className="text-left text-ink">
                      {toPersianDigits(address.postal_code)}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-4 border-t border-line pt-3">
                {deleteId === address.id ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] text-red-600">این آدرس حذف شود؟</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDelete(address.id)}
                        disabled={deleting}
                        className="rounded-[6px] bg-red-500 px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                      >
                        {deleting ? 'در حال حذف...' : 'حذف'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(null)}
                        className="rounded-[6px] px-3 py-1.5 text-[12px] font-medium text-muted transition-colors hover:text-ink"
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteId(address.id)}
                    aria-label={`حذف آدرس ${address.label || ''}`}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition-colors hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                    حذف
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {formOpen ? (
        <section className="card p-6" aria-labelledby="address-form-title">
          <h3 id="address-form-title" className="text-[15px] font-bold text-ink">
            افزودن آدرس جدید
          </h3>
          <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
            {apiError ? (
              <div className="sm:col-span-2">
                <AlertBox tone="error">{apiError}</AlertBox>
              </div>
            ) : null}

            <div>
              <label htmlFor="address-label" className="label">
                برچسب (اختیاری)
              </label>
              <input
                id="address-label"
                type="text"
                placeholder="مثلاً خانه یا محل کار"
                className="field"
                value={form.label}
                onChange={set('label')}
              />
            </div>

            <div>
              <label htmlFor="address-fullname" className="label">
                نام گیرنده
              </label>
              <input
                id="address-fullname"
                type="text"
                autoComplete="name"
                className={`field ${errors.fullName ? 'border-red-400' : ''}`}
                value={form.fullName}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'address-fullname-error' : undefined}
                onChange={set('fullName')}
              />
              <FieldError id="address-fullname-error">{errors.fullName}</FieldError>
            </div>

            <div>
              <label htmlFor="address-phone" className="label">
                شماره تماس
              </label>
              <input
                id="address-phone"
                type="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="09123456789"
                className={`field ${errors.phone ? 'border-red-400' : ''}`}
                value={form.phone}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'address-phone-error' : undefined}
                onChange={set('phone')}
              />
              <FieldError id="address-phone-error">{errors.phone}</FieldError>
            </div>

            <div>
              <label htmlFor="address-province" className="label">
                استان
              </label>
              <select
                id="address-province"
                className={`field ${errors.province ? 'border-red-400' : ''}`}
                value={form.province}
                aria-invalid={Boolean(errors.province)}
                aria-describedby={errors.province ? 'address-province-error' : undefined}
                onChange={set('province')}
              >
                <option value="">انتخاب استان</option>
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
              <FieldError id="address-province-error">{errors.province}</FieldError>
            </div>

            <div>
              <label htmlFor="address-city" className="label">
                شهر
              </label>
              <input
                id="address-city"
                type="text"
                className={`field ${errors.city ? 'border-red-400' : ''}`}
                value={form.city}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'address-city-error' : undefined}
                onChange={set('city')}
              />
              <FieldError id="address-city-error">{errors.city}</FieldError>
            </div>

            <div>
              <label htmlFor="address-postal" className="label">
                کد پستی (اختیاری)
              </label>
              <input
                id="address-postal"
                type="text"
                dir="ltr"
                inputMode="numeric"
                className={`field ${errors.postalCode ? 'border-red-400' : ''}`}
                value={form.postalCode}
                aria-invalid={Boolean(errors.postalCode)}
                aria-describedby={errors.postalCode ? 'address-postal-error' : undefined}
                onChange={set('postalCode')}
              />
              <FieldError id="address-postal-error">{errors.postalCode}</FieldError>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address-text" className="label">
                نشانی کامل
              </label>
              <textarea
                id="address-text"
                rows={3}
                placeholder="خیابان، کوچه، پلاک و واحد"
                className={`field resize-none ${errors.address ? 'border-red-400' : ''}`}
                value={form.address}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? 'address-text-error' : undefined}
                onChange={set('address')}
              />
              <FieldError id="address-text-error">{errors.address}</FieldError>
            </div>

            <label htmlFor="address-default" className="flex cursor-pointer items-center gap-2 text-[12.5px] text-ink sm:col-span-2">
              <input
                id="address-default"
                type="checkbox"
                className="h-4 w-4 rounded border-line accent-[#090909]"
                checked={form.isDefault}
                onChange={set('isDefault')}
              />
              این آدرس به‌عنوان آدرس پیش‌فرض ثبت شود
            </label>

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'در حال ذخیره...' : 'ذخیره آدرس'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setForm(EMPTY_FORM);
                  setErrors({});
                  setApiError('');
                }}
                className="btn-ghost"
              >
                انصراف
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </div>
  );
}
