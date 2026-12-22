import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import QtyInput from '../components/ui/QtyInput.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';
import { formatPrice, toPersianDigits } from '../lib/format.js';

const FREE_SHIPPING_FROM = 2000000;
const STANDARD_SHIPPING = 45000;
const COUPON_KEY = 'stride_coupon';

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

export default function Cart() {
  const { items, count, subtotal, updateQty, remove } = useCart();
  const { push } = useToast();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Re-validate the stored coupon whenever the cart changes (discount depends on subtotal).
  useEffect(() => {
    if (!items.length) {
      setCoupon(null);
      writeStoredCoupon(null);
      return;
    }
    const stored = readStoredCoupon();
    if (!stored?.code) {
      setCoupon(null);
      return;
    }
    let alive = true;
    setCheckingCoupon(true);
    api('/coupons/validate', { method: 'POST', body: { code: stored.code, subtotal } })
      .then((res) => {
        if (!alive) return;
        if (res.valid) {
          setCoupon({ code: res.code, discount: res.discount });
          writeStoredCoupon({ code: res.code, discount: res.discount });
        } else {
          setCoupon(null);
          writeStoredCoupon(null);
          setCouponMsg({ type: 'error', text: res.error || 'کد تخفیف معتبر نیست.' });
        }
      })
      .catch(() => {
        if (alive) setCoupon(null);
      })
      .finally(() => {
        if (alive) setCheckingCoupon(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, items.length]);

  const applyCoupon = useCallback(
    async (code) => {
      const trimmed = String(code || '').trim();
      if (!trimmed) {
        setCouponMsg({ type: 'error', text: 'کد تخفیف را وارد کنید.' });
        return;
      }
      setCheckingCoupon(true);
      try {
        const res = await api('/coupons/validate', { method: 'POST', body: { code: trimmed, subtotal } });
        if (res.valid) {
          setCoupon({ code: res.code, discount: res.discount });
          writeStoredCoupon({ code: res.code, discount: res.discount });
          setCouponInput(res.code);
          setCouponMsg({ type: 'success', text: `کد تخفیف «${res.code}» اعمال شد.` });
          push({ variant: 'success', title: 'کد تخفیف اعمال شد' });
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
    },
    [subtotal, push]
  );

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    writeStoredCoupon(null);
    setCouponInput('');
    setCouponMsg(null);
  }, []);

  const discount = coupon?.discount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= FREE_SHIPPING_FROM ? 0 : STANDARD_SHIPPING;
  const total = afterDiscount + shipping;

  if (!items.length) {
    return (
      <main className="container-x py-10 sm:py-14">
        <h1 className="section-title mb-6">سبد خرید</h1>
        <EmptyState
          icon={ShoppingBag}
          title="سبد خرید شما خالی است"
          description="هنوز محصولی به سبد خرید اضافه نکرده‌اید. محصولات جدید را ببینید و خرید را شروع کنید."
          action={
            <Link to="/products" className="btn-primary">
              شروع خرید
            </Link>
          }
        />
      </main>
    );
  }

  return (
    <main className="container-x py-8 sm:py-10">
      <nav aria-label="مسیر صفحه" className="mb-4 flex items-center gap-1.5 text-[11.5px] text-muted">
        <Link to="/" className="transition-colors hover:text-ink">
          خانه
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-ink">سبد خرید</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="section-title">سبد خرید</h1>
        <p className="text-[12.5px] text-muted">{toPersianDigits(count)} کالا در سبد خرید</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        {/* Items */}
        <section aria-label="اقلام سبد خرید" className="card divide-y divide-line">
          <ul>
            {items.map((item) => (
              <li key={item.key} className="flex gap-3 p-3.5 sm:gap-4 sm:p-4">
                <Link to={`/product/${item.slug}`} className="shrink-0" aria-label={item.name}>
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-24 w-20 rounded-[6px] bg-cloud object-cover sm:h-28 sm:w-24"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {item.brand ? <p className="text-[10.5px] text-muted">{item.brand}</p> : null}
                      <Link
                        to={`/product/${item.slug}`}
                        className="mt-0.5 block truncate text-[13.5px] font-bold text-ink transition-colors hover:text-lime-dark"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        {item.size ? `سایز: ${item.size}` : null}
                        {item.size && item.color ? ' · ' : null}
                        {item.color ? `رنگ: ${item.color}` : null}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.key)}
                      aria-label={`حذف ${item.name} از سبد خرید`}
                      className="shrink-0 rounded-[6px] p-1.5 text-muted transition-colors hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                    <QtyInput
                      value={item.qty}
                      max={item.maxStock || 10}
                      onChange={(value) => updateQty(item.key, value)}
                    />
                    <div className="text-end">
                      <p className="text-[10.5px] text-muted">
                        <span className="sr-only">قیمت واحد: </span>
                        {formatPrice(item.price)}
                      </p>
                      <p className="text-[13.5px] font-extrabold text-ink">{formatPrice(item.price * item.qty)}</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Summary */}
        <aside aria-label="خلاصه سفارش" className="card self-start p-4 lg:sticky lg:top-24">
          <h2 className="mb-3 text-[14px] font-bold text-ink">خلاصه سفارش</h2>

          {/* Coupon */}
          <div className="rounded-[6px] border border-line bg-offwhite p-3">
            <label htmlFor="coupon-code" className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-ink">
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
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCoupon(couponInput);
                }}
              >
                <input
                  id="coupon-code"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="مثلاً STRIDE10"
                  className="field flex-1"
                  autoComplete="off"
                />
                <button type="submit" className="btn-primary shrink-0 px-4 py-2.5" disabled={checkingCoupon}>
                  {checkingCoupon ? '...' : 'اعمال'}
                </button>
              </form>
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

          <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-[13px]">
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

          <button type="button" onClick={() => navigate('/checkout')} className="btn-lime mt-4 w-full">
            تکمیل خرید
          </button>
          <Link to="/products" className="btn-outline mt-2 w-full">
            ادامه خرید
          </Link>

          <p className="mt-3 text-center text-[10.5px] leading-5 text-muted">
            ارسال استاندارد برای سفارش‌های بالای {formatPrice(FREE_SHIPPING_FROM)} رایگان است.
          </p>
        </aside>
      </div>
    </main>
  );
}
