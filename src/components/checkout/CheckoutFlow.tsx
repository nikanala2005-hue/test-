'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronLeft, CreditCard, Loader2, Truck, Wallet } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { PROVINCES, SHIPPING_METHODS } from '@/lib/constants';
import { formatPrice, toFa, toEn } from '@/lib/format';

const STEPS = ['اطلاعات مشتری', 'آدرس ارسال', 'روش ارسال', 'پرداخت', 'بازبینی سفارش'];

type Customer = { name: string; email: string; phone: string };
type AddressForm = { province: string; city: string; postalCode: string; line: string; note: string };

export function CheckoutFlow({
  user,
  defaultAddress,
}: {
  user: { name: string; email: string; phone: string | null } | null;
  defaultAddress: AddressForm | null;
}) {
  const { lines, subtotal, clear, ready } = useCart();
  const { toast } = useToast();
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<Customer>({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [address, setAddress] = useState<AddressForm>(
    defaultAddress || { province: 'تهران', city: '', postalCode: '', line: '', note: '' }
  );
  const [shipping, setShipping] = useState('standard');
  const [payment, setPayment] = useState('cod');
  const [coupon, setCoupon] = useState('');
  const [couponState, setCouponState] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const shippingCost = SHIPPING_METHODS.find((m) => m.id === shipping)?.price || 0;
  const freeShipping = subtotal >= 5000000 && shipping !== 'pickup';
  const effectiveShipping = freeShipping ? 0 : shippingCost;
  const discount = couponState?.discount || 0;
  const total = Math.max(0, subtotal - discount) + effectiveShipping;

  const canNext = useMemo(() => {
    if (step === 0) {
      return (
        customer.name.trim().length >= 3 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) &&
        /^09\d{9}$/.test(toEn(customer.phone))
      );
    }
    if (step === 1) {
      return (
        address.province.length > 0 &&
        address.city.trim().length >= 2 &&
        /^\d{10}$/.test(toEn(address.postalCode)) &&
        address.line.trim().length >= 10
      );
    }
    return true;
  }, [step, customer, address]);

  async function applyCoupon() {
    if (!coupon.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await fetch('/api/coupon/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: coupon.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'کد تخفیف معتبر نیست');
      setCouponState({ code: data.code, discount: data.discount });
      toast({ title: 'کد تخفیف اعمال شد', description: `${formatPrice(data.discount)} تخفیف` });
    } catch (err) {
      setCouponState(null);
      setCouponError(err instanceof Error ? err.message : 'خطا در اعمال کد');
    } finally {
      setCouponLoading(false);
    }
  }

  async function placeOrder() {
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          address,
          shippingMethod: shipping,
          paymentMethod: payment,
          couponCode: couponState?.code || null,
          items: lines.map((l) => ({
            productId: l.productId,
            color: l.color,
            size: l.size || null,
            quantity: l.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ثبت سفارش انجام نشد');
      clear();
      router.push(`/checkout/confirmation/${data.number}`);
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'خطا در ثبت سفارش', tone: 'error' });
      setSubmitting(false);
    }
  }

  if (!ready) {
    return <div className="container-luxe py-20 text-[13px] text-muted">در حال بارگذاری…</div>;
  }

  if (lines.length === 0) {
    return (
      <div className="container-luxe flex flex-col items-center py-24 text-center">
        <h1 className="text-[22px] font-semibold text-ink">سبد خرید خالی است</h1>
        <p className="mt-3 text-[12.5px] text-muted">برای ادامه، ابتدا محصولی به سبد خرید اضافه کنید.</p>
        <Link href="/shop" className="btn-primary mt-7">
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="container-luxe py-10">
      <h1 className="text-[24px] font-semibold text-ink">تکمیل خرید</h1>

      <ol className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-4">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10.5px] ${
                i < step
                  ? 'border-ink bg-ink text-cream-100'
                  : i === step
                    ? 'border-ink text-ink'
                    : 'border-line text-muted'
              }`}
            >
              {i < step ? <Check size={11} /> : toFa(i + 1)}
            </span>
            <span className={`text-[11.5px] ${i === step ? 'font-medium text-ink' : 'text-muted'}`}>{label}</span>
            {i < STEPS.length - 1 ? <ChevronLeft size={12} className="text-cream-300" /> : null}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          {step === 0 ? (
            <div className="space-y-5">
              <h2 className="text-[15px] font-semibold text-ink">اطلاعات مشتری</h2>
              <div>
                <label className="label" htmlFor="name">
                  نام و نام خانوادگی
                </label>
                <input
                  id="name"
                  className="field"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="مثلاً سارا محمدی"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="email">
                    ایمیل
                  </label>
                  <input
                    id="email"
                    dir="ltr"
                    className="field"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="phone">
                    شماره موبایل
                  </label>
                  <input
                    id="phone"
                    dir="ltr"
                    className="field"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="09123456789"
                  />
                </div>
              </div>
              {!user ? (
                <p className="text-[11.5px] text-muted">
                  حساب دارید؟{' '}
                  <Link href="/account/login?next=/checkout" className="text-ink underline underline-offset-4">
                    وارد شوید
                  </Link>{' '}
                  تا سفارش‌های شما در پنل کاربری ثبت شود.
                </p>
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-5">
              <h2 className="text-[15px] font-semibold text-ink">آدرس تحویل</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="province">
                    استان
                  </label>
                  <select
                    id="province"
                    className="field"
                    value={address.province}
                    onChange={(e) => setAddress({ ...address, province: e.target.value })}
                  >
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="city">
                    شهر
                  </label>
                  <input
                    id="city"
                    className="field"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    placeholder="تهران"
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="postal">
                  کد پستی (۱۰ رقم)
                </label>
                <input
                  id="postal"
                  dir="ltr"
                  className="field"
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  placeholder="1968874512"
                />
              </div>
              <div>
                <label className="label" htmlFor="line">
                  نشانی کامل پستی
                </label>
                <textarea
                  id="line"
                  rows={3}
                  className="field resize-none"
                  value={address.line}
                  onChange={(e) => setAddress({ ...address, line: e.target.value })}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                />
              </div>
              <div>
                <label className="label" htmlFor="note">
                  توضیحات سفارش (اختیاری)
                </label>
                <input
                  id="note"
                  className="field"
                  value={address.note}
                  onChange={(e) => setAddress({ ...address, note: e.target.value })}
                  placeholder="مثلاً زنگ واحد خراب است"
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <h2 className="text-[15px] font-semibold text-ink">روش ارسال</h2>
              {SHIPPING_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center justify-between border p-4 transition-colors ${
                    shipping === method.id ? 'border-ink bg-cream-50' : 'border-line hover:border-ink/40'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shipping === method.id}
                      onChange={() => setShipping(method.id)}
                      className="accent-ink-900"
                    />
                    <span>
                      <span className="block text-[13px] font-medium text-ink">{method.title}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">{method.description}</span>
                    </span>
                  </span>
                  <span className="text-[12px] text-ink">
                    {method.price === 0 ? 'رایگان' : freeShipping ? 'رایگان' : formatPrice(method.price)}
                  </span>
                </label>
              ))}
              {freeShipping ? (
                <p className="text-[11.5px] text-emerald-700">سفارش شما شامل ارسال رایگان است.</p>
              ) : null}
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <h2 className="text-[15px] font-semibold text-ink">روش پرداخت</h2>
              <label
                className={`flex cursor-pointer items-start gap-3 border p-4 ${
                  payment === 'cod' ? 'border-ink bg-cream-50' : 'border-line'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === 'cod'}
                  onChange={() => setPayment('cod')}
                  className="mt-1 accent-ink-900"
                />
                <span>
                  <span className="flex items-center gap-2 text-[13px] font-medium text-ink">
                    <Wallet size={15} /> پرداخت هنگام تحویل
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-6 text-muted">
                    مبلغ سفارش را هنگام دریافت کالا به مأمور پست پرداخت می‌کنید.
                  </span>
                </span>
              </label>

              <div className="flex items-start gap-3 border border-dashed border-line bg-cream-50 p-4 opacity-80">
                <CreditCard size={16} className="mt-0.5 text-muted" />
                <div>
                  <p className="text-[13px] font-medium text-ink">پرداخت آنلاین با درگاه بانکی</p>
                  <p className="mt-1 text-[11.5px] leading-6 text-muted">
                    درگاه پرداخت آنلاین در حال راه‌اندازی است و به‌زودی فعال می‌شود. تا آن زمان می‌توانید از پرداخت
                    هنگام تحویل استفاده کنید.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-6">
              <h2 className="text-[15px] font-semibold text-ink">بازبینی سفارش</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-line p-4">
                  <p className="text-[11px] text-muted">مشتری</p>
                  <p className="mt-1.5 text-[12.5px] text-ink">{customer.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted" dir="ltr">
                    {customer.phone}
                  </p>
                  <p className="text-[11.5px] text-muted" dir="ltr">
                    {customer.email}
                  </p>
                </div>
                <div className="border border-line p-4">
                  <p className="text-[11px] text-muted">آدرس</p>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-ink">
                    {address.province}، {address.city}
                    <br />
                    {address.line}
                    <br />
                    کد پستی: {toFa(address.postalCode)}
                  </p>
                </div>
                <div className="border border-line p-4">
                  <p className="text-[11px] text-muted">روش ارسال</p>
                  <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-ink">
                    <Truck size={14} />
                    {SHIPPING_METHODS.find((m) => m.id === shipping)?.title}
                  </p>
                </div>
                <div className="border border-line p-4">
                  <p className="text-[11px] text-muted">روش پرداخت</p>
                  <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-ink">
                    <Wallet size={14} />
                    پرداخت هنگام تحویل
                  </p>
                </div>
              </div>

              <div className="border border-line">
                <ul className="divide-y divide-line">
                  {lines.map((l) => (
                    <li key={l.key} className="flex items-center gap-3 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.image} alt={l.name} className="h-14 w-14 object-cover" />
                      <div className="flex-1">
                        <p className="text-[12.5px] text-ink">{l.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {l.color}
                          {l.size ? ` · ${l.size}` : ''} · {toFa(l.quantity)} عدد
                        </p>
                      </div>
                      <p className="text-[12px] text-ink">{formatPrice(l.price * l.quantity)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn-ghost disabled:opacity-40"
            >
              مرحله قبل
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => canNext && setStep((s) => s + 1)}
                disabled={!canNext}
                className="btn-primary"
              >
                مرحله بعد
              </button>
            ) : (
              <button type="button" onClick={placeOrder} disabled={submitting} className="btn-primary">
                {submitting ? <Loader2 size={15} className="animate-spin" /> : null}
                ثبت سفارش
              </button>
            )}
          </div>
          {!canNext && step < 4 ? (
            <p className="mt-3 text-[11px] text-rose-600">لطفاً اطلاعات این مرحله را کامل و صحیح وارد کنید.</p>
          ) : null}
        </div>

        <aside className="h-fit border border-line bg-cream-50 p-6 lg:sticky lg:top-[200px]">
          <h2 className="text-[14px] font-semibold text-ink">خلاصه سفارش</h2>
          <ul className="mt-4 space-y-2 border-b border-line pb-4 text-[11.5px]">
            {lines.map((l) => (
              <li key={l.key} className="flex items-center justify-between gap-2">
                <span className="line-clamp-1 text-muted">
                  {l.name} × {toFa(l.quantity)}
                </span>
                <span className="text-ink">{formatPrice(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <label className="label" htmlFor="coupon">
              کد تخفیف
            </label>
            <div className="flex gap-2">
              <input
                id="coupon"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="WELCOME10"
                dir="ltr"
                className="field flex-1"
              />
              <button type="button" onClick={applyCoupon} disabled={couponLoading} className="btn-ghost px-4">
                {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'اعمال'}
              </button>
            </div>
            {couponError ? <p className="mt-2 text-[11px] text-rose-600">{couponError}</p> : null}
            {couponState ? (
              <p className="mt-2 text-[11px] text-emerald-700">
                کد {couponState.code} اعمال شد ({formatPrice(couponState.discount)} تخفیف)
              </p>
            ) : null}
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[12.5px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="text-ink">{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex items-center justify-between text-emerald-700">
                <dt>تخفیف</dt>
                <dd>− {formatPrice(discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-muted">هزینه ارسال</dt>
              <dd className="text-ink">{effectiveShipping === 0 ? 'رایگان' : formatPrice(effectiveShipping)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3 text-[14px] font-semibold">
              <dt className="text-ink">مبلغ قابل پرداخت</dt>
              <dd className="text-ink">{formatPrice(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
