import { Link } from 'react-router-dom';
import { MessageSquare, Store, PenLine, Info } from 'lucide-react';

export default function AccountReviews() {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">نظرات من</h2>
          <p className="panel-sub">تجربه خرید خود را با دیگر کاربران به اشتراک بگذارید.</p>
        </div>
      </div>

      <div className="empty">
        <MessageSquare size={32} />
        <h3>فهرست نظرات شما در دسترس نیست</h3>
        <p>
          در حال حاضر امکان نمایش فهرست تجمیع‌شدهٔ نظرات ثبت‌شدهٔ شما وجود ندارد؛ اما می‌توانید به‌راحتی از صفحهٔ هر
          کالا نظر خود را ثبت یا مشاهده کنید.
        </p>
      </div>

      <div className="hr" />

      <div className="alert alert--info" role="note" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          برای ثبت یا ویرایش نظر، کالای مورد نظر را در فروشگاه پیدا کنید و در بخش «نظرات» صفحهٔ آن، امتیاز و متن
          نظر خود را ثبت کنید. نظرات شما پس از بررسی منتشر می‌شوند.
        </div>
      </div>

      <div className="acc-head-actions" style={{ marginTop: 14 }}>
        <Link to="/shop" className="btn btn--primary">
          <Store size={16} />
          مرور فروشگاه و ثبت نظر
        </Link>
      </div>

      <div className="acc-auth-note" style={{ marginTop: 14 }}>
        <PenLine size={13} style={{ verticalAlign: -2 }} /> راهنما: نظرات منتشرشده شما در صفحهٔ همان کالا نمایش داده
        می‌شوند و با ورود به حساب کاربری همیشه قابل مشاهده هستند.
      </div>
    </section>
  );
}
