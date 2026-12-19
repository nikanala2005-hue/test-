import Link from 'next/link';
import { Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SITE } from '@/lib/constants';
import { NewsletterForm } from '@/components/home/NewsletterForm';

const quickLinks = [
  { label: 'صفحه اصلی', href: '/' },
  { label: 'فروشگاه', href: '/shop' },
  { label: 'درباره ما', href: '/about' },
  { label: 'تماس با ما', href: '/contact' },
  { label: 'مجله مد و استایل', href: '/blog' },
];

const serviceLinks = [
  { label: 'راهنمای خرید', href: '/shop' },
  { label: 'پیگیری سفارش', href: '/account/orders' },
  { label: 'قوانین و مقررات', href: '/about' },
  { label: 'شرایط بازگشت کالا', href: '/about' },
  { label: 'سوالات متداول', href: '/contact' },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink-900 text-cream-200">
      <div className="border-b border-cream-100/10">
        <div className="container-luxe grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-[28px] tracking-luxe text-cream-100">MAJORI</p>
            <p className="mt-4 max-w-xs text-[12.5px] leading-7 text-cream-300/75">
              ماجوری، خانه‌ای برای چرم دست‌دوز ایرانی؛ کیف و کفشی که با گذر زمان زیباتر می‌شود. طراحی مینیمال،
              دوخت ماندگار و متریال اصیل.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="اینستاگرام"
                className="flex h-9 w-9 items-center justify-center border border-cream-100/20 text-cream-200 transition-colors hover:border-cream-100 hover:text-cream-100"
              >
                <Instagram size={15} />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noreferrer"
                aria-label="تلگرام"
                className="flex h-9 w-9 items-center justify-center border border-cream-100/20 text-cream-200 transition-colors hover:border-cream-100 hover:text-cream-100"
              >
                <Send size={15} />
              </a>
              <a
                href={`mailto:${SITE.email}`}
                aria-label="ایمیل"
                className="flex h-9 w-9 items-center justify-center border border-cream-100/20 text-cream-200 transition-colors hover:border-cream-100 hover:text-cream-100"
              >
                <Mail size={15} />
              </a>
            </div>
          </div>

          <div>
            <p className="mb-5 text-[12px] font-medium tracking-wide text-cream-100">دسترسی سریع</p>
            <ul className="space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[12.5px] text-cream-300/75 transition-colors hover:text-cream-100">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-5 text-[12px] font-medium tracking-wide text-cream-100">خدمات مشتریان</p>
            <ul className="space-y-2.5">
              {serviceLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[12.5px] text-cream-300/75 transition-colors hover:text-cream-100">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-5 text-[12px] font-medium tracking-wide text-cream-100">اطلاعات تماس</p>
            <ul className="space-y-3 text-[12.5px] text-cream-300/75">
              <li className="flex items-start gap-2">
                <Phone size={14} className="mt-1 shrink-0 text-cream-300/60" />
                <span dir="ltr">{SITE.phone}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-1 shrink-0 text-cream-300/60" />
                <span className="leading-6">{SITE.address}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail size={14} className="mt-1 shrink-0 text-cream-300/60" />
                <span dir="ltr">{SITE.email}</span>
              </li>
              <li className="text-cream-300/60">{SITE.hours}</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-b border-cream-100/10">
        <div className="container-luxe flex flex-col items-center gap-6 py-8 sm:flex-row sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="flex h-14 w-14 flex-col items-center justify-center border border-cream-100/20 text-center text-[8px] leading-3 text-cream-300/70">
              نماد
              <br />
              اعتماد
            </span>
            <span className="flex h-14 w-14 flex-col items-center justify-center border border-cream-100/20 text-center text-[8px] leading-3 text-cream-300/70">
              ساماندهی
              <br />
              رسانه
            </span>
            <span className="flex h-14 w-14 flex-col items-center justify-center border border-cream-100/20 text-center text-[8px] leading-3 text-cream-300/70">
              پرداخت
              <br />
              امن
            </span>
          </div>
          <div className="w-full max-w-sm">
            <p className="mb-2 text-[12px] text-cream-100">عضویت در خبرنامه ماجوری</p>
            <NewsletterForm tone="dark" />
          </div>
        </div>
      </div>

      <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-[11px] text-cream-300/60 sm:flex-row">
        <p>© {new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(1404)} MAJORI — تمامی حقوق محفوظ است.</p>
        <div className="flex items-center gap-4">
          <span>طراحی و توسعه: استودیو ماجوری</span>
          <span className="hidden h-3 w-px bg-cream-100/20 sm:block" />
          <span>پرداخت امن از طریق درگاه بانکی</span>
        </div>
      </div>
    </footer>
  );
}
