import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ShoppingBag, Tag, X } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { formatPrice, toEnglishDigits } from '../lib/format.js';

const FREE_SHIPPING_FROM = 2000000;
const STANDARD_SHIPPING = 45000;
const EXPRESS_SHIPPING = 95000;
const COUPON_KEY = 'stride_coupon';

const PROVINCES = [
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

const DELIVERY_OPTIONS = [
  {
    value: 'standard',
    title: 'ارسال استاندارد',
    hint: '۱ تا ۳ روز کاری',
    price: formatPrice(STANDARD_SHIPPING),
  },
  {
    value: 'express',
    title: 'ارسال سریع',
    hint: '۲۴ ساعته',
    price: formatPrice(EXPRESS_SHIPPING),
  },
];

const readStoredCoupon = () => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(COUPON_KEY) || 'null');
    return parsed && parsed.code ? parsed : null;
  } catch {
    return null;
  }
};

const writeStoredCoupon = (coupon) => {
  try {
    if (coupon) sessionStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
    else sessionStorage.removeItem(COUPON_KEY);
  } catch {
    /* storage unavailable */
  }
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const initialForm = {
  fullName: '',
  phone: '',
  email: '',
  province: '',
  city: '',
  address: '',
  postalCode: '',
  notes: '',
};

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [delivery, setDelivery] = useState('standard');
  const [coupon, setCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState(() => readStoredCoupon()?.code || '');
  const [couponMsg, setCouponMsg] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Prefill contact info from the logged-in user (only fields the user hasn't typed into).
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
      email: prev.email || user.email || '',
    }));
  }, [user]);

  // Restore a coupon validated on the cart page.
  useEffect(() => {
    const stored = readStoredCoupon();
    if (!stored?.code || !items.length) return;
    let alive = true;
    api('/coupons/validate', { method: 'POST', body: { code: stored.code, subtotal } })
      .then((res) => {
        if (!alive) return;
        if (res.valid) {
          setCoupon({ code: res.code, discount: res.discount });
          writeStoredCoupon({ code: res.code, discount: res.discount });
        } else {
          writeStoredCoupon(null);
        }
      })
      .catch(() => {
        /* coupon stays unapplied */
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = () => {
    const next = {};
    const fullName = form.fullName.trim();
    if (!fullName) next.fullName = 'نام و نام خانوادگی را وارد کنید.';

    const phoneDigits = toEnglishDigits(form.phone).replace(/\D/g, '');
    if (!phoneDigits) next.phone = 'شماره موبایل را وارد کنید.';
    else if (phoneDigits.length < 10 || phoneDigits.length > 11)
      next.phone = 'شماره موبایل باید ۱۰ یا ۱۱ رقم باشد.';

    const email = form.email.trim();
    if (email && !EMAIL_RE.test(email)) next.email = 'ایمیل معتبر نیست.';

    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (!form.city.trim()) next.city = 'نام شهر را وارد کنید.';
    if (!form.address.trim()) next.address = 'آدرس کامل را وارد کنید.';

    const postal = toEnglishDigits(form.postalCode).replace(/\D/g, '');
    if (postal && postal.length !== 10) next.postalCode = 'کد پستی باید ۱۰ رقم باشد.';

    return next;
  };

  const discount = coupon?.discount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = useMemo(() => {
    if (delivery === 'express') return EXPRESS_SHIPPING;
    return afterDiscount >= FREE_SHIPPING_FROM ? 0 : STANDARD_SHIPPING;
  }, [delivery, afterDiscount]);
  const total = afterDiscount + shipping;

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) {
      setCouponMsg({ type: 'error', text: 'کد تخفیف را وارد کنید.' });
      return;
    }
    setCheckingCoupon(true);
    try {
      const res = await api('/coupons/validate', { method: 'POST', body: { code, subtotal } });
      if (res.valid) {
        setCoupon({ code: res.code, discount: res.discount });
        writeStoredCoupon({ code: res.code, discount: res.discount });
        setCouponMsg({ type: 'success', text: `کد تخفیف «${res.code}» اعمال شد.` });
      } else {
        setCoupon(null);
        writeStoredCoupon(null);
        setCouponMsg({ type: 'error', text: res.error || 'کد تخفیف معتبر نیست.' });
      }
    } catch (err) {
      setCouponMsg({ type: 'error', text: err.message });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    writeStoredCoupon(null);
    setCouponInput('');
    setCouponMsg(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setApiError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      const firstKey = ['fullName', 'phone', 'email', 'province', 'city', 'address', 'postalCode'].find(
        (key) => nextErrors[key]
      );
      if (firstKey) document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size || null,
            color: item.color || null,
            qty: item.qty,
          })),
          fullName: form.fullName.trim(),
          phone: toEnglishDigits(form.phone).replace(/\D/g, ''),
          email: form.email.trim() || null,
          province: form.province,
          city: form.city.trim(),
          address: form.address.trim(),
          postalCode: toEnglishDigits(form.postalCode).replace(/\D/g, '') || null,
          notes: form.notes.trim() || null,
          deliveryMethod: delivery,
          couponCode: coupon?.code || null,
        },
      });
      clear();
      writeStoredCoupon(null);
      navigate(`/order/${order.number}`, { state: { order } });
    } catch (err) {
      setApiError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <main className="container-x py-10 sm:py-14">
        <h1 className="section-title mb-6">تکمیل خرید</h1>
        <EmptyState
          icon={ShoppingBag}
          title="سبد خرید شما خالی است"
          description="برای ثبت سفارش ابتدا محصولات مورد نظرتان را به سبد خرید اضافه کنید."
          action={
            <Link to="/products" className="btn-primary">
              رفتن به فروشگاه
            </Link>
          }
        />
      </main>
    );
  }

  const errorText = (name) => errors[name] || null;

  return (
    <main className="container-x py-8 sm:py-10">
      <nav aria-label="مسیر صفحه" className="mb-4 flex items-center gap-1.5 text-[11.5px] text-muted">
        <Link to="/" className="transition-colors hover:text-ink">
          خانه
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/cart" className="transition-colors hover:text-ink">
          سبد خرید
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-ink">تکمیل خرید</span>
      </nav>

      <h1 className="section-title mb-6">تکمیل خرید</h1>

      {apiError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] leading-6 text-red-600"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
          <p>{apiError}</p>
        </div>
      ) : null}

      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        {/* Form */}
        <div className="space-y-6">
          <section aria-labelledby="contact-heading" className="card p-4 sm:p-5">
            <h2 id="contact-heading" className="mb-4 text-[14px] font-bold text-ink">
              اطلاعات تماس
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="field-fullName" className="label">
                  نام و نام خانوادگی <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id="field-fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  aria-invalid={Boolean(errorText('fullName'))}
                  aria-describedby={errorText('fullName') ? 'err-fullName' : undefined}
                  className="field"
                  autoComplete="name"
                />
                {errorText('fullName') ? (
                  <p id="err-fullName" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('fullName')}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="field-phone" className="label">
                  شماره موبایل <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id="field-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  aria-invalid={Boolean(errorText('phone'))}
                  aria-describedby={errorText('phone') ? 'err-phone' : undefined}
                  className="field text-start"
                  autoComplete="tel"
                />
                {errorText('phone') ? (
                  <p id="err-phone" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('phone')}
                  </p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="field-email" className="label">
                  ایمیل <span className="text-[10.5px] font-normal text-muted">(اختیاری)</span>
                </label>
                <input
                  id="field-email"
                  type="email"
                  dir="ltr"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  aria-invalid={Boolean(errorText('email'))}
                  aria-describedby={errorText('email') ? 'err-email' : undefined}
                  className="field text-start"
                  autoComplete="email"
                />
                {errorText('email') ? (
                  <p id="err-email" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('email')}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <section aria-labelledby="address-heading" className="card p-4 sm:p-5">
            <h2 id="address-heading" className="mb-4 text-[14px] font-bold text-ink">
              آدرس تحویل سفارش
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="field-province" className="label">
                  استان <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <select
                  id="field-province"
                  value={form.province}
                  onChange={(e) => setField('province', e.target.value)}
                  aria-invalid={Boolean(errorText('province'))}
                  aria-describedby={errorText('province') ? 'err-province' : undefined}
                  className="field"
                >
                  <option value="">انتخاب استان</option>
                  {PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
                {errorText('province') ? (
                  <p id="err-province" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('province')}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="field-city" className="label">
                  شهر <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <input
                  id="field-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setField('city', e.target.value)}
                  aria-invalid={Boolean(errorText('city'))}
                  aria-describedby={errorText('city') ? 'err-city' : undefined}
                  className="field"
                  autoComplete="address-level2"
                />
                {errorText('city') ? (
                  <p id="err-city" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('city')}
                  </p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="field-address" className="label">
                  آدرس کامل <span aria-hidden="true" className="text-red-500">*</span>
                </label>
                <textarea
                  id="field-address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                  aria-invalid={Boolean(errorText('address'))}
                  aria-describedby={errorText('address') ? 'err-address' : undefined}
                  className="field resize-none"
                  autoComplete="street-address"
                />
                {errorText('address') ? (
                  <p id="err-address" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('address')}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="field-postalCode" className="label">
                  کد پستی <span className="text-[10.5px] font-normal text-muted">(اختیاری)</span>
                </label>
                <input
                  id="field-postalCode"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={form.postalCode}
                  onChange={(e) => setField('postalCode', e.target.value)}
                  aria-invalid={Boolean(errorText('postalCode'))}
                  aria-describedby={errorText('postalCode') ? 'err-postalCode' : undefined}
                  className="field text-start"
                  autoComplete="postal-code"
                />
                {errorText('postalCode') ? (
                  <p id="err-postalCode" role="alert" className="mt-1 text-[11px] text-red-500">
                    {errorText('postalCode')}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="field-notes" className="label">
                  توضیحات سفارش <span className="text-[10.5px] font-normal text-muted">(اختیاری)</span>
                </label>
                <textarea
                  id="field-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  className="field resize-none"
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="delivery-heading" className="card p-4 sm:p-5">
            <h2 id="delivery-heading" className="mb-4 text-[14px] font-bold text-ink">
              روش ارسال
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {DELIVERY_OPTIONS.map((option) => {
                const isFree = option.value === 'standard' && afterDiscount >= FREE_SHIPPING_FROM;
                const active = delivery === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[6px] border p-3.5 transition-colors ${
                      active ? 'border-ink bg-offwhite' : 'border-line bg-white hover:border-muted'
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={option.value}
                        checked={active}
                        onChange={() => setDelivery(option.value)}
                        className="mt-1 h-4 w-4 accent-[#090909]"
                      />
                      <span>
                        <span className="block text-[13px] font-bold text-ink">{option.title}</span>
                        <span className="mt-0.5 block text-[11px] text-muted">{option.hint}</span>
                      </span>
                    </span>
                    <span className={`text-[12.5px] font-extrabold ${isFree ? 'text-lime-dark' : 'text-ink'}`}>
                      {isFree ? 'رایگان' : option.price}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside aria-label="خلاصه سفارش" className="card self-start p-4 lg:sticky lg:top-24">
          <h2 className="mb-3 text-[14px] font-bold text-ink">سفارش شما</h2>

          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 py-3">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-14 w-11 shrink-0 rounded-[6px] bg-cloud object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-ink">{item.name}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted">
                    {item.size ? `سایز: ${item.size}` : null}
                    {item.size && item.color ? ' · ' : null}
                    {item.color ? `رنگ: ${item.color}` : null}
                    {' · '}
                    تعداد: {item.qty}
                  </p>
                </div>
                <span className="shrink-0 text-[11.5px] font-bold text-ink">{formatPrice(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          {/* Coupon */}
          <div className="mt-4 rounded-[6px] border border-line bg-offwhite p-3">
            <label htmlFor="checkout-coupon" className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-ink">
              <Tag className="h-3.5 w-3.5" strokeWidth={1.7} />
              کد تخفیف
            </label>
            {coupon ? (
              <div className="flex items-center justify-between gap-2 rounded-[6px] border border-lime/60 bg-white px-3 py-2">
                <span className="text-[12px] font-bold text-ink">{coupon.code}</span>
                <span className="flex items-center gap-2 text-[11.5px]">
                  <span className="font-bold text-lime-dark">−{formatPrice(coupon.discount)}</span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="حذف کد تخفیف"
                    className="rounded p-0.5 text-muted transition-colors hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  id="checkout-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="مثلاً STRIDE10"
                  className="field flex-1"
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="btn-primary shrink-0 px-4 py-2.5"
                  disabled={checkingCoupon}
                >
                  {checkingCoupon ? '...' : 'اعمال'}
                </button>
              </div>
            )}
            {couponMsg ? (
              <p
                role={couponMsg.type === 'error' ? 'alert' : 'status'}
                className={`mt-2 text-[11px] leading-5 ${couponMsg.type === 'error' ? 'text-red-500' : 'text-lime-dark'}`}
              >
                {couponMsg.text}
              </p>
            ) : null}
          </div>

          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع سبد خرید</dt>
              <dd className="font-semibold text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">تخفیف</dt>
              <dd className={`font-semibold ${discount ? 'text-lime-dark' : 'text-ink'}`}>
                {discount ? `−${formatPrice(discount)}` : formatPrice(0)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">هزینه ارسال</dt>
              <dd className="font-semibold text-ink">
                {shipping === 0 ? <span className="text-lime-dark">رایگان</span> : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <dt className="text-[13.5px] font-bold text-ink">مبلغ قابل پرداخت</dt>
              <dd className="text-[16px] font-extrabold text-ink">{formatPrice(total)}</dd>
            </div>
          </dl>

          <div
            role="note"
            className="mt-4 rounded-[6px] border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11.5px] font-medium leading-6 text-amber-800"
          >
            درگاه پرداخت آنلاین هنوز متصل نشده است. سفارش شما در حالت آزمایشی ثبت میشود و پرداختی انجام نمیشود.
          </div>

          <button type="submit" className="btn-lime mt-4 w-full" disabled={submitting}>
            {submitting ? 'در حال ثبت سفارش...' : 'ثبت سفارش'}
          </button>
          <Link to="/cart" className="btn-ghost mt-1 w-full">
            بازگشت به سبد خرید
          </Link>
        </aside>
      </form>
    </main>
  );
}
