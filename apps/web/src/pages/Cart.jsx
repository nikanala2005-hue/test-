import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, Ticket, Truck, ShieldCheck, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { formatNumber, formatPrice, toFa } from '../lib/format';
import QuantityInput from '../components/QuantityInput';
import Seo from '../components/Seo';

export default function Cart() {
  const { items, subtotal, count, updateQuantity, remove, clear } = useCart();
  const { settings } = useSettings();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState(null);
  const [checking, setChecking] = useState(false);

  const freeThreshold = Number(settings.free_shipping_threshold ?? 5000000);
  const shippingCost = Number(settings.shipping_cost ?? 45000);
  const shipping = subtotal >= freeThreshold || subtotal === 0 ? 0 : shippingCost;
  const discount = applied?.discount || 0;
  const total = Math.max(subtotal - discount + shipping, 0);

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

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    setChecking(true);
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
      setChecking(false);
    }
  };

  const removeCoupon = () => {
    setApplied(null);
    setCoupon('');
    sessionStorage.removeItem('autodrive_coupon');
  };

  if (items.length === 0) {
    return (
      <>
        <Seo title="سبد خرید" description="سبد خرید شما خالی است." />
        <div className="page-head">
          <div className="container">
            <h1>سبد خرید</h1>
            <div className="breadcrumb">
              <Link to="/">خانه</Link> <span>/</span> <span>سبد خرید</span>
            </div>
          </div>
        </div>
        <div className="container" style={{ padding: '60px 0' }}>
          <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
            <ShoppingBag size={38} style={{ color: '#d5d5d5', marginBottom: 10 }} />
            <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>سبد خرید شما خالی است</h2>
            <p className="muted" style={{ fontSize: 12.5, marginBottom: 16 }}>
              محصولات مورد نیاز خودروی خود را از فروشگاه انتخاب کنید.
            </p>
            <Link to="/shop" className="btn btn--primary">
              رفتن به فروشگاه
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Seo title="سبد خرید" description="مشاهده و ویرایش سبد خرید اتو درایو." />
      <div className="page-head">
        <div className="container">
          <h1>سبد خرید</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <span>سبد خرید ({toFa(count)} کالا)</span>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="cart-layout">
          <div>
            <div className="cart-list">
              {items.map((item) => (
                <div className="cart-row" key={item.productId}>
                  <Link to={`/product/${item.product.slug}`}>
                    <img src={item.product.image} alt={item.product.name} />
                  </Link>
                  <div>
                    <Link to={`/product/${item.product.slug}`} className="cart-name">
                      {item.product.name}
                    </Link>
                    <div className="cart-sub">
                      {item.product.brand?.name} · کد {item.product.sku}
                    </div>
                    <div className="cart-sub" style={{ color: item.product.inStock ? '#1a7f45' : '#b3261e' }}>
                      {item.product.inStock ? 'موجود' : 'ناموجود'}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <QuantityInput
                        value={item.quantity}
                        onChange={(qty) => updateQuantity(item.productId, qty)}
                        max={Math.min(item.product.stock || 20, 20)}
                      />
                    </div>
                  </div>
                  <div className="cart-line-total">{formatPrice(item.product.price * item.quantity)}</div>
                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() => remove(item.productId)}
                    aria-label="حذف از سبد"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, flexWrap: 'wrap', gap: 10 }}>
              <Link to="/shop" className="link-more">
                <ArrowLeft size={13} /> ادامه خرید
              </Link>
              <button type="button" className="link-more" onClick={clear} style={{ color: '#b3261e' }}>
                <Trash2 size={13} /> خالی کردن سبد
              </button>
            </div>
          </div>

          <aside className="summary-card">
            <div className="summary-title">خلاصه سفارش</div>
            <div className="summary-row">
              <span>مبلغ کالاها ({toFa(count)} عدد)</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>هزینه ارسال</span>
              <strong>{shipping === 0 ? 'رایگان' : formatPrice(shipping)}</strong>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: '#1a7f45' }}>
                <span>تخفیف ({applied.code})</span>
                <strong style={{ color: '#1a7f45' }}>{formatPrice(discount)}</strong>
              </div>
            )}

            {subtotal < freeThreshold && (
              <div className="alert alert--info" style={{ marginTop: 6, fontSize: 11.5 }}>
                <Truck size={13} style={{ verticalAlign: '-2px', marginInlineEnd: 4 }} />
                {formatPrice(freeThreshold - subtotal)} تا ارسال رایگان باقی مانده است.
              </div>
            )}

            <div style={{ marginTop: 10 }}>
              {applied ? (
                <div className="chip" style={{ width: '100%', justifyContent: 'space-between', padding: '7px 12px' }}>
                  <span>
                    <Ticket size={12} /> {applied.label}
                  </span>
                  <button type="button" onClick={removeCoupon} aria-label="حذف کد تخفیف">
                    حذف
                  </button>
                </div>
              ) : (
                <div className="coupon-row">
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="کد تخفیف"
                    aria-label="کد تخفیف"
                  />
                  <button type="button" className="btn btn--ghost btn--sm" onClick={applyCoupon} disabled={checking}>
                    {checking ? <Loader2 size={13} className="spin" /> : 'اعمال'}
                  </button>
                </div>
              )}
            </div>

            <div className="summary-total">
              <span>مبلغ قابل پرداخت</span>
              <span>{formatPrice(total)}</span>
            </div>

            <button type="button" className="btn btn--primary btn--block" style={{ marginTop: 14 }} onClick={() => navigate('/checkout')}>
              ادامه فرآیند خرید
            </button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 11, color: '#999', marginTop: 10 }}>
              <ShieldCheck size={13} /> پرداخت امن و ضمانت بازگشت کالا
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
