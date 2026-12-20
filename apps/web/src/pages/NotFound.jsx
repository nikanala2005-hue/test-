import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Seo from '../components/Seo';

export default function NotFound() {
  return (
    <>
      <Seo title="صفحه یافت نشد" />
      <div className="container" style={{ padding: '80px 0 90px' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <Compass size={40} style={{ color: '#d5d5d5', marginBottom: 10 }} />
          <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>۴۰۴ — صفحه پیدا نشد</h1>
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 18 }}>
            آدرسی که وارد کرده‌اید وجود ندارد یا جابه‌جا شده است.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn--primary btn--sm">
              صفحه اصلی
            </Link>
            <Link to="/shop" className="btn btn--ghost btn--sm">
              فروشگاه
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
