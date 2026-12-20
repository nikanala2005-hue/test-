import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, Banknote, Loader2, ShoppingBag, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatNumber, formatPrice, toFa, PROVINCES } from '../lib/format';
import Seo from '../components/Seo';

export default function Checkout() {
  const { items, subtotal, count, clear } = useCart();
  const { settings } = useSettings();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    province: '',
    city: '',
    address: '',
    postalCode: '',
    note: '',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = sessionStorage.getItem('autodrive_coupon');
    if (saved && subtotal > 0) {
      try {
        const parsed = JSON.parse(saved);
        setApplied(parsed);
        setCoupon(parsed.code);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const freeThreshold = Number(settings.free_shipping_threshold ?? 5000000);
  const shippingCost = useMemo(() => {
    if (shippingMethod === 'express') return Number(settings.express_shipping_cost ?? 120000);
    return subtotal >= freeThreshold ? 0 : Number(settings.shipping_cost ?? 45000);
  }, [shippingMethod, subtotal, settings, freeThreshold]);

  const discount = applied?.discount || 0;
  const total = Math.max(subtotal - discount + shippingCost, 0);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'نام را وارد کنید.';
    if (!form.lastName.trim()) next.lastName = 'نام خانوادگی را وارد کنید.';
    if (!/^09\d{9}$/.test(form.phone)) next.phone = 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = 'ایمیل معتبر نیست.';
    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (!form.city.trim()) next.city = 'شهر را وارد کنید.';
    if (form.address.trim().length < 10) next.address = 'آدرس کامل را وارد کنید.';
    if (form.postalCode && !/^\d{10}$/.test(form.postalCode)) next.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setCheckingCoupon(true);
    try {
      const data = await api.post('/coupons/validate', { code: coupon, subtotal });
      setApplied(data);
      sessionStorage.setItem('autodrive_coupon', JSON.stringify(data));
      toast.success(`کد تخفیف اعمال شد: ${data.label}`);
    } catch (err) {
      setApplied(null);
      sessionStorage.removeItem('autodrive_coupon');
      toast.error(err.message);
    } finally {
      setCheckingCoupon(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await api.post('/orders', {
        ...form,
        shippingMethod,
        paymentMethod,
        couponCode: applied?.code || null,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      sessionStorage.removeItem('autodrive_coupon');
      await clear();
      navigate('/order-success', { state: { order: data.order, payment: data.payment } });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <ShoppingBag size={36} style={{ color: '#d5d5d5', marginBottom: 10 }} />
          <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>برای تسویه حساب سبد خرید خالی است</h2>
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 16 }}>
            ابتدا محصولات مورد نیاز خود را انتخاب کنید.
          </p>
          <Link to="/shop" className="btn btn--primary">
            رفتن به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo title="تسویه حساب" description="تکمیل اطلاعات ارسال و پرداخت سفارش." />
      <div className="page-head">
        <div className="container">
          <h1>تسویه حساب</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <Link to="/cart">سبد خرید</Link> <span>/</span>
            <span>تسویه حساب</span>
          </div>
        </div>
      </div>

      <div className="container">
        <form className="checkout-grid" onSubmit={submit}>
          <div>
            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">اطلاعات گیرنده</div>
                {!user && (
                  <Link to="/login?next=%2Fcheckout" className="link-more" style={{ fontSize: 11.5 }}>
                    قبلاً ثبت‌نام کرده‌اید؟ ورود
                  </Link>
                )}
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>
                    نام <span className="req">*</span>
                  </label>
                  <input className="input" value={form.firstName} onChange={update('firstName')} />
                  {errors.firstName && <span className="field-error">{errors.firstName}</span>}
                </div>
                <div className="field">
                  <label>
                    نام خانوادگی <span className="req">*</span>
                  </label>
                  <input className="input" value={form.lastName} onChange={update('lastName')} />
                  {errors.lastName && <span className="field-error">{errors.lastName}</span>}
                </div>
                <div className="field">
                  <label>
                    شماره موبایل <span className="req">*</span>
                  </label>
                  <input
                    className="input"
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="09123456789"
                    inputMode="numeric"
                  />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                <div className="field">
                  <label>ایمیل</label>
                  <input className="input" value={form.email} onChange={update('email')} placeholder="name@example.com" />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="field">
                  <label>
                    استان <span className="req">*</span>
                  </label>
                  <select className="select" value={form.province} onChange={update('province')}>
                    <option value="">انتخاب استان</option>
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  {errors.province && <span className="field-error">{errors.province}</span>}
                </div>
                <div className="field">
                  <label>
                    شهر <span className="req">*</span>
                  </label>
                  <input className="input" value={form.city} onChange={update('city')} />
                  {errors.city && <span className="field-error">{errors.city}</span>}
                </div>
                <div className="field full">
                  <label>
                    آدرس کامل <span className="req">*</span>
                  </label>
                  <textarea className="textarea" value={form.address} onChange={update('address')} />
                  {errors.address && <span className="field-error">{errors.address}</span>}
                </div>
                <div className="field">
                  <label>کد پستی</label>
                  <input className="input" value={form.postalCode} onChange={update('postalCode')} inputMode="numeric" />
                  {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
                </div>
                <div className="field">
                  <label>توضیحات سفارش</label>
                  <input className="input" value={form.note} onChange={update('note')} placeholder="اختیاری" />
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">روش ارسال</div>
              </div>
              <label className={`option-card ${shippingMethod === 'standard' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="shipping"
                  checked={shippingMethod === 'standard'}
                  onChange={() => setShippingMethod('standard')}
                />
                <Truck size={16} />
                <span>ارسال استاندارد (۲ تا ۴ روز کاری)</span>
                <span className="price">
                  {subtotal >= freeThreshold ? 'رایگان' : formatPrice(settings.shipping_cost ?? 45000)}
                </span>
              </label>
              <label className={`option-card ${shippingMethod === 'express' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="shipping"
                  checked={shippingMethod === 'express'}
                  onChange={() => setShippingMethod('express')}
                />
                <Truck size={16} />
                <span>ارسال سریع (۲۴ ساعته)</span>
                <span className="price">{formatPrice(settings.express_shipping_cost ?? 120000)}</span>
              </label>
            </div>

            <div className="panel">
              <div className="panel-head">
                <div className="panel-title">روش پرداخت</div>
              </div>
              <label className={`option-card ${paymentMethod === 'online' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                />
                <CreditCard size={16} />
                <span>پرداخت آنلاین</span>
              </label>
              <label className={`option-card ${paymentMethod === 'cod' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <Banknote size={16} />
                <span>پرداخت در محل (هنگام تحویل)</span>
              </label>
              {paymentMethod === 'online' && (
                <div className="alert alert--info" style={{ marginTop: 10 }}>
                  <Info size={13} style={{ verticalAlign: '-2px', marginInlineEnd: 4 }} />
                  درگاه پرداخت آنلاین هنوز به فروشگاه متصل نشده است. سفارش شما ثبت می‌شود و برای هماهنگی پرداخت با
                  شما تماس گرفته می‌شود.
                </div>
              )}
            </div>
          </div>

          <aside className="summary-card">
            <div className="summary-title">خلاصه سفارش</div>
            <div style={{ maxHeight: 210, overflow: 'auto', marginBottom: 6 }}>
              {items.map((item) => (
                <div className="summary-row" key={item.productId} style={{ alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ display: 'flex', gap: 8 }}>
                    <img
                      src={item.product.image}
                      alt=""
                      style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover', background: '#f5f5f5' }}
                    />
                    <span>
                      <span style={{ display: 'block', fontSize: 11.5, color: '#333', fontWeight: 600, maxWidth: 150 }}>
                        {item.product.name}
                      </span>
                      <span style={{ fontSize: 10.5, color: '#999' }}>{toFa(item.quantity)} عدد</span>
                    </span>
                  </span>
                  <strong style={{ fontSize: 11.5 }}>{formatNumber(item.product.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="summary-row" style={{ borderTop: '1px solid #f2f2f2' }}>
              <span>مبلغ کالاها</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>هزینه ارسال</span>
              <strong>{shippingCost === 0 ? 'رایگان' : formatPrice(shippingCost)}</strong>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: '#1a7f45' }}>
                <span>تخفیف ({applied.code})</span>
                <strong style={{ color: '#1a7f45' }}>{formatPrice(discount)}</strong>
              </div>
            )}

            {!applied && (
              <div className="coupon-row">
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="کد تخفیف" aria-label="کد تخفیف" />
                <button type="button" className="btn btn--ghost btn--sm" onClick={applyCoupon} disabled={checkingCoupon}>
                  {checkingCoupon ? <Loader2 size={13} className="spin" /> : 'اعمال'}
                </button>
              </div>
            )}

            <div className="summary-total">
              <span>مبلغ قابل پرداخت</span>
              <span>{formatPrice(total)}</span>
            </div>

            <button type="submit" className="btn btn--primary btn--block" style={{ marginTop: 14 }} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={15} className="spin" /> در حال ثبت سفارش…
                </>
              ) : (
                'ثبت سفارش'
              )}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 11, color: '#999', marginTop: 10 }}>
              <ShieldCheck size={13} /> اطلاعات شما به‌صورت امن نگهداری می‌شود
            </div>
          </aside>
        </form>
      </div>
    </>
  );
}
