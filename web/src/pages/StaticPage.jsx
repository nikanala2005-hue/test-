import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useReveal.js';

const pages = {
  about: {
    title: 'درباره استراید',
    intro: 'استراید یک فروشگاه تخصصی کتانی است که با تمرکز بر اصالت کالا، تجربه خرید ساده و پشتیبانی واقعی ساخته شده است.',
    blocks: [
      {
        heading: 'داستان ما',
        body: 'از یک علاقه ساده به کتانی شروع کردیم؛ به این باور رسیدیم که یک جفت کفش درست می‌تواند روز آدم را تغییر دهد. امروز در استراید مدل‌های منتخب برندهای جهانی را با ضمانت اصالت و قیمت شفاف ارائه می‌کنیم.',
      },
      {
        heading: 'چه چیزی ما را متفاوت می‌کند',
        body: 'هر محصول پیش از ارسال بررسی می‌شود، موجودی سایزها به‌صورت زنده به‌روزرسانی می‌شود و تیم پشتیبانی در تمام روزهای هفته پاسخگوی شماست. بازگشت کالا تا ۳۰ روز بدون دردسر انجام می‌شود.',
      },
    ],
  },
  contact: {
    title: 'تماس با ما',
    intro: 'تیم استراید هر روز از ۹ تا ۲۱ پاسخگوی شماست.',
    blocks: [
      { heading: 'پشتیبانی', body: '۰۲۱-۹۱۰۰۰۰۰۰ — پشتیبانی تلفنی و پاسخگویی به پیام‌ها در تمام روزهای هفته.' },
      { heading: 'همکاری با ما', body: 'برای همکاری تجاری، فروش عمده یا پیشنهاد همکاری، ایمیل partners@stride.example را ارسال کنید.' },
    ],
  },
  faq: {
    title: 'پرسش‌های متداول',
    intro: 'پاسخ پرتکرارترین سوال‌ها درباره خرید، ارسال و بازگشت کالا.',
    blocks: [
      { heading: 'ارسال و تحویل', body: 'ارسال استاندارد بین ۱ تا ۳ روز کاری انجام می‌شود و برای سفارش‌های بالای ۲ میلیون تومان رایگان است. ارسال سریع ۲۴ ساعته نیز با هزینه جداگانه در دسترس است.' },
      { heading: 'بازگشت کالا', body: 'تا ۳۰ روز پس از خرید، در صورت استفاده‌نشدن کالا و سالم بودن جعبه، امکان بازگشت یا تعویض سایز وجود دارد.' },
      { heading: 'اصالت کالا', body: 'همه محصولات از مسیر رسمی تأمین می‌شوند و در صورت مشاهده هرگونه مغایرت، مبلغ به‌صورت کامل بازگردانده می‌شود.' },
      { heading: 'پرداخت', body: 'درگاه پرداخت آنلاین هنوز متصل نشده است؛ سفارش‌ها در حالت آزمایشی ثبت می‌شوند و هیچ پرداختی انجام نمی‌شود.' },
    ],
  },
  terms: {
    title: 'شرایط و ضوابط',
    intro: 'با ثبت سفارش در استراید، شرایط زیر را می‌پذیرید.',
    blocks: [
      { heading: 'ثبت سفارش', body: 'قیمت‌ها به تومان و شامل مالیات بر ارزش افزوده است. سفارش پس از تأیید موجودی و اطلاعات ارسال، وارد مرحله آماده‌سازی می‌شود.' },
      { heading: 'تغییر یا لغو سفارش', body: 'تا پیش از ارسال، امکان تغییر یا لغو سفارش با تماس با پشتیبانی وجود دارد.' },
      { heading: 'مسئولیت‌ها', body: 'اطلاعات آدرس و شماره تماس باید دقیق وارد شود؛ مسئولیت تأخیر ناشی از اطلاعات نادرست با خریدار است.' },
    ],
  },
  privacy: {
    title: 'حریم خصوصی',
    intro: 'اطلاعات شما فقط برای پردازش سفارش و بهبود تجربه خرید استفاده می‌شود.',
    blocks: [
      { heading: 'اطلاعاتی که ذخیره می‌کنیم', body: 'نام، ایمیل، شماره موبایل، آدرس و تاریخچه سفارش‌ها ذخیره می‌شود تا بتوانیم سفارش‌ها را پردازش و پیگیری کنیم.' },
      { heading: 'اشتراک‌گذاری اطلاعات', body: 'اطلاعات شما با هیچ شخص ثالثی به‌جز شرکت‌های حمل‌ونقل برای تحویل سفارش به اشتراک گذاشته نمی‌شود.' },
      { heading: 'امنیت', body: 'رمز عبورها به‌صورت هش‌شده نگهداری می‌شوند و دسترسی به اطلاعات سفارش‌ها فقط با احراز هویت امکان‌پذیر است.' },
    ],
  },
};

export default function StaticPage({ page }) {
  const data = pages[page] || pages.about;
  useDocumentTitle(data.title);

  return (
    <div className="container-x py-10">
      <nav aria-label="مسیر" className="mb-4 text-[11px] text-muted">
        <Link to="/" className="hover:text-ink">
          خانه
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink">{data.title}</span>
      </nav>

      <h1 className="text-[24px] font-extrabold text-ink">{data.title}</h1>
      <p className="mt-2 max-w-2xl text-[13px] leading-7 text-muted">{data.intro}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {data.blocks.map((block) => (
          <section key={block.heading} className="rounded-xl border border-line bg-white p-5">
            <h2 className="text-[14px] font-bold text-ink">{block.heading}</h2>
            <p className="mt-2 text-[12.5px] leading-7 text-muted">{block.body}</p>
          </section>
        ))}
      </div>

      {page === 'contact' ? (
        <div className="mt-6 grid gap-3 rounded-xl bg-offwhite p-5 sm:grid-cols-3">
          <p className="flex items-center gap-2 text-[12px] text-ink">
            <Phone className="h-4 w-4 text-lime-dark" /> ۰۲۱-۹۱۰۰۰۰۰۰
          </p>
          <p className="flex items-center gap-2 text-[12px] text-ink" dir="ltr">
            <Mail className="h-4 w-4 text-lime-dark" /> support@stride.example
          </p>
          <p className="flex items-center gap-2 text-[12px] text-ink">
            <MapPin className="h-4 w-4 text-lime-dark" /> تهران، خیابان ولیعصر
          </p>
        </div>
      ) : null}

      <Link to="/products" className="btn-primary mt-8 inline-flex">
        مشاهده محصولات
      </Link>
    </div>
  );
}
