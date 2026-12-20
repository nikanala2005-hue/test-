import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package, ArrowLeft, Info } from 'lucide-react';
import { formatPrice, toFa } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import Seo from '../components/Seo';

export default function OrderSuccess() {
  const { state } = useLocation();
  const { user } = useAuth();
  const order = state?.order;
  const payment = state?.payment;

  if (!order) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <Package size={36} style={{ color: '#d5d5d5', marginBottom: 10 }} />
          <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>سفارشی برای نمایش وجود ندارد</h2>
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 16 }}>
            برای مشاهده سفارش‌های خود به پنل کاربری مراجعه کنید.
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
      <Seo title={`سفارش ${order.orderNumber}`} description="سفارش شما با موفقیت ثبت شد." />
      <div className="container" style={{ padding: '44px 0 60px' }}>
        <div className="panel" style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', paddingBottom: 18, borderBottom: '1px solid #f2f2f2' }}>
            <CheckCircle2 size={44} style={{ color: '#1a7f45', marginBottom: 10 }} />
            <h1 style={{ fontSize: 19, fontWeight: 800 }}>سفارش شما با موفقیت ثبت شد</h1>
            <p className="muted" style={{ fontSize: 12.5, marginTop: 6 }}>
              شماره سفارش: <strong style={{ color: '#1a1a1a', letterSpacing: 0.5 }}>{order.orderNumber}</strong>
            </p>
          </div>

          <div style={{ padding: '16px 0' }}>
            <div className="summary-row">
              <span>مبلغ کالاها</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>
            {order.discount > 0 && (
              <div className="summary-row" style={{ color: '#1a7f45' }}>
                <span>تخفیف</span>
                <strong style={{ color: '#1a7f45' }}>{formatPrice(order.discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>هزینه ارسال</span>
              <strong>{order.shippingCost === 0 ? 'رایگان' : formatPrice(order.shippingCost)}</strong>
            </div>
            <div className="summary-total">
              <span>مبلغ نهایی</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="summary-row">
              <span>تعداد اقلام</span>
              <strong>{toFa(order.items.reduce((sum, i) => sum + i.quantity, 0))} عدد</strong>
            </div>
          </div>

          {payment?.message && (
            <div className="alert alert--info">
              <Info size={13} style={{ verticalAlign: '-2px', marginInlineEnd: 4 }} />
              {payment.message}
            </div>
          )}

          <div className="alert alert--success" style={{ marginTop: 10 }}>
            وضعیت پرداخت سفارش «{order.paymentStatus === 'paid' ? 'پرداخت شده' : 'پرداخت نشده'}» است. تا زمانی که
            درگاه پرداخت متصل نشود، هیچ پرداختی به‌صورت خودکار تأیید نمی‌شود.
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            {user && (
              <Link to={`/account/orders/${order.id}`} className="btn btn--primary" style={{ flex: 1 }}>
                پیگیری سفارش
              </Link>
            )}
            <Link to="/shop" className="btn btn--ghost" style={{ flex: 1 }}>
              ادامه خرید <ArrowLeft size={14} />
            </Link>
          </div>

          <p className="muted" style={{ fontSize: 11.5, marginTop: 14, lineHeight: 2 }}>
            شماره سفارش را نزد خود نگه دارید. کارشناسان اتو درایو برای هماهنگی ارسال با شما تماس می‌گیرند.
          </p>
        </div>
      </div>
    </>
  );
}
