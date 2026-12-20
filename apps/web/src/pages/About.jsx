import { Link } from 'react-router-dom';
import { BadgeCheck, Truck, Headset, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { toFa } from '../lib/format';
import Seo from '../components/Seo';

const STATS = [
  { value: 24000, label: 'قطعه موجود در انبار' },
  { value: 1200, label: 'برند و تأمین‌کننده' },
  { value: 96000, label: 'سفارش موفق' },
  { value: 30, label: 'روز ضمانت بازگشت' },
];

export default function About() {
  const { settings } = useSettings();
  return (
    <>
      <Seo title="درباره ما" description="داستان اتو درایو؛ فروشگاه تخصصی قطعات یدکی خودرو با تمرکز بر اصالت کالا و تجربه خرید حرفه‌ای." />
      <div className="page-head">
        <div className="container">
          <h1>درباره اتو درایو</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <span>درباره ما</span>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 32, alignItems: 'center' }}>
            <div>
              <h2 className="section-title" style={{ fontSize: 25 }}>
                از دل گاراژ، برای جاده
              </h2>
              <p style={{ fontSize: 13.5, lineHeight: 2.2, color: '#4b4b4b', marginTop: 14 }}>
                اتو درایو با این باور شروع شد که خرید قطعه یدکی نباید حدس و گمان باشد. ما مجموعه‌ای از قطعات
                اورجینال و عملکردی را گرد هم آورده‌ایم تا هر راننده بتواند با اطمینان، قطعه درست را برای خودروی
                خود انتخاب کند.
              </p>
              <p style={{ fontSize: 13.5, lineHeight: 2.2, color: '#4b4b4b', marginTop: 10 }}>
                هر محصول با کد فنی، برند سازنده و فهرست خودروهای سازگار ارائه می‌شود؛ و تیم پشتیبانی ما پیش از
                خرید در انتخاب قطعه درست کنار شماست. از دیسک ترمز و لنت تا سیستم تعلیق و قطعات موتوری، همه با
                ضمانت اصالت کالا و امکان بازگشت تا ۳۰ روز.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                <Link to="/shop" className="btn btn--primary">
                  مشاهده محصولات <ArrowLeft size={14} />
                </Link>
                <Link to="/contact" className="btn btn--ghost">
                  تماس با کارشناسان
                </Link>
              </div>
            </div>
            <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid #eee' }}>
              <img src="/images/banner-brands.jpg" alt="قطعات موتوری اتو درایو" style={{ width: '100%', height: 340, objectFit: 'cover' }} />
            </div>
          </div>

          <div className="stat-grid" style={{ marginTop: 34 }}>
            {STATS.map((stat) => (
              <div className="stat-card" key={stat.label} style={{ textAlign: 'center' }}>
                <div className="stat-value" style={{ fontSize: 24, color: '#D71920' }}>
                  {toFa(stat.value.toLocaleString('en-US'))}+
                </div>
                <div className="stat-label" style={{ justifyContent: 'center', marginTop: 4 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="why-grid" style={{ marginTop: 26 }}>
            <div className="why-item">
              <div className="why-icon">
                <BadgeCheck size={21} />
              </div>
              <div>
                <div className="why-title">ضمانت اصالت</div>
                <div className="why-sub">کد رهگیری و گارانتی کتبی برای هر قطعه</div>
              </div>
            </div>
            <div className="why-item">
              <div className="why-icon">
                <Truck size={21} />
              </div>
              <div>
                <div className="why-title">ارسال سریع</div>
                <div className="why-sub">ارسال به سراسر کشور در ۲۴ تا ۷۲ ساعت</div>
              </div>
            </div>
            <div className="why-item">
              <div className="why-icon">
                <Headset size={21} />
              </div>
              <div>
                <div className="why-title">مشاوره تخصصی</div>
                <div className="why-sub">انتخاب قطعه درست با راهنمایی کارشناس</div>
              </div>
            </div>
            <div className="why-item">
              <div className="why-icon">
                <ShieldCheck size={21} />
              </div>
              <div>
                <div className="why-title">پرداخت امن</div>
                <div className="why-sub">تراکنش‌های محافظت‌شده و قابل پیگیری</div>
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 26 }}>
            <div className="panel-head">
              <div className="panel-title">اطلاعات تماس فروشگاه</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, fontSize: 12.5 }}>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>تلفن</div>
                <div style={{ fontWeight: 700 }}>{settings.phone}</div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>ایمیل</div>
                <div style={{ fontWeight: 700 }}>{settings.email}</div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>نشانی</div>
                <div style={{ fontWeight: 700 }}>{settings.address}</div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>ساعات پاسخگویی</div>
                <div style={{ fontWeight: 700 }}>{settings.work_hours}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
