import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Send, MessageCircle, Phone, Mail, MapPin, Clock, ArrowLeft, ShieldCheck } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { api } from '../lib/api';
import { getCategories } from '../lib/catalog';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const data = await api.post('/newsletter', { email });
      toast.success(data.message || 'عضویت شما ثبت شد.');
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <BrandLogo size={40} variant="light" />
              <div>
                <div className="brand-name">اتو درایو</div>
                <div className="brand-tag">عملکرد بهتر، رانندگی بهتر</div>
              </div>
            </Link>
            <p className="footer-desc">
              اتو درایو، فروشگاه تخصصی قطعات یدکی و لوازم مصرفی خودرو؛ با تمرکز بر اصالت کالا، تنوع محصولات و
              تجربه خرید حرفه‌ای برای علاقه‌مندان به خودرو.
            </p>
            <div className="social-row">
              <a className="social-btn" href={settings.instagram || '#'} target="_blank" rel="noreferrer" aria-label="اینستاگرام">
                <Instagram size={16} />
              </a>
              <a className="social-btn" href={settings.telegram || '#'} target="_blank" rel="noreferrer" aria-label="تلگرام">
                <Send size={16} />
              </a>
              <a className="social-btn" href={settings.whatsapp || '#'} target="_blank" rel="noreferrer" aria-label="واتس‌اپ">
                <MessageCircle size={16} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="footer-title">دسترسی سریع</h4>
            <div className="footer-links">
              <Link to="/shop">فروشگاه</Link>
              <Link to="/brands">برندها</Link>
              <Link to="/shop?sort=popular">بهترین فروش‌ها</Link>
              <Link to="/shop?discounted=1">محصولات تخفیف‌دار</Link>
              <Link to="/about">درباره ما</Link>
              <Link to="/contact">تماس با ما</Link>
            </div>
            <h4 className="footer-title" style={{ marginTop: 20 }}>
              خدمات مشتریان
            </h4>
            <div className="footer-links">
              <Link to="/account/orders">پیگیری سفارش</Link>
              <Link to="/contact">بازگشت کالا</Link>
              <Link to="/contact">شرایط و قوانین</Link>
              <Link to="/contact">حریم خصوصی</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-title">دسته‌بندی‌ها</h4>
            <div className="footer-links">
              {categories.slice(0, 9).map((cat) => (
                <Link key={cat.id} to={`/shop?category=${cat.slug}`}>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="footer-title">عضویت در خبرنامه</h4>
            <p className="footer-desc" style={{ marginTop: 0, fontSize: 11.5 }}>
              برای دریافت جدیدترین تخفیف‌ها و پیشنهادها ایمیل خود را وارد کنید.
            </p>
            <form className="newsletter-form" onSubmit={subscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ایمیل شما"
                required
                aria-label="ایمیل برای خبرنامه"
              />
              <button type="submit" className="btn btn--primary" disabled={sending}>
                {sending ? '...' : 'ارسال'}
              </button>
            </form>
            <div className="footer-contact" style={{ marginTop: 18 }}>
              <div>
                <Phone size={14} />
                <span>{settings.phone || '۰۲۱-۹۱۰۰۲۲۳۳'}</span>
              </div>
              <div>
                <Mail size={14} />
                <span>{settings.email || 'support@autodrive.ir'}</span>
              </div>
              <div>
                <MapPin size={14} />
                <span>{settings.address || 'تهران، بزرگراه شهید همت، مجتمع تجاری خودرو'}</span>
              </div>
              <div>
                <Clock size={14} />
                <span>{settings.work_hours || 'شنبه تا پنجشنبه ۹ تا ۱۸'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} اتو درایو — تمامی حقوق مادی و معنوی محفوظ است.</span>
          <div className="pay-badges">
            <span className="pay-badge">VISA</span>
            <span className="pay-badge">Mastercard</span>
            <span className="pay-badge">شتاب</span>
            <span className="pay-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={11} /> پرداخت امن
            </span>
          </div>
          <Link to="/shop" className="link-more" style={{ color: '#cfcfcf' }}>
            خرید قطعات اصل <ArrowLeft size={13} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
