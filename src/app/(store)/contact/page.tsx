import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, Minus, Phone, Plus } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Header';
import { ContactForm } from '@/components/contact/ContactForm';
import { SITE, SOCIALS } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'تماس با ما',
  description:
    'برای مشاوره خرید، پیگیری سفارش یا هر پرسشی درباره محصولات چرمی ماجوری با ما تماس بگیرید یا پیام خود را ثبت کنید.',
};

const FAQS = [
  {
    question: 'ارسال سفارش چقدر زمان می‌برد؟',
    answer:
      'سفارش‌های تهران و کرج با ارسال اکسپرس در ۱ تا ۲ روز کاری و سایر شهرها با پست پیشتاز در ۳ تا ۵ روز کاری به دست شما می‌رسد. سفارش‌های بالای ۵ میلیون تومان ارسال رایگان دارند.',
  },
  {
    question: 'شرایط بازگشت کالا چگونه است؟',
    answer:
      'تا ۷ روز پس از دریافت کالا، در صورت استفاده‌نشدن و سالم بودن برچسب‌ها و بسته‌بندی، امکان بازگشت یا تعویض وجود دارد. کافی است شماره سفارش را برای ما ارسال کنید تا هماهنگی لازم انجام شود.',
  },
  {
    question: 'از محصولات چرمی چطور نگهداری کنم؟',
    answer:
      'چرم را از نور مستقیم خورشید و حرارت دور نگه دارید، هر هفته با پارچه نخی نرم گردگیری کنید و هر سه ماه یک لایه نازک واکس یا کرم مخصوص چرم بزنید. اگر کالا خیس شد، در دمای اتاق خشک شود و هرگز از سشوار استفاده نکنید.',
  },
  {
    question: 'سایز کفش یا ابعاد کیف را از کجا بدانم؟',
    answer:
      'در صفحه هر محصول، ابعاد دقیق کیف و جدول سایز کفش آمده است. اگر بین دو سایز هستید، برای کفش چرم نیم‌سایز بزرگ‌تر را پیشنهاد می‌کنیم. برای مشاوره دقیق می‌توانید با شماره بوتیک تماس بگیرید.',
  },
  {
    question: 'روش‌های پرداخت کدام‌اند؟',
    answer:
      'پرداخت از طریق درگاه بانکی معتبر (شتاب) انجام می‌شود و پس از ثبت سفارش، لینک پرداخت در اختیار شما قرار می‌گیرد. برای سفارش‌های حضوری، پرداخت در بوتیک ماجوری هم امکان‌پذیر است.',
  },
];

export default function ContactPage() {
  return (
    <div className="container-luxe">
      <div className="border-b border-line py-5">
        <Breadcrumbs items={[{ label: 'تماس با ما' }]} />
      </div>

      <header className="pt-12 sm:pt-16">
        <p className="eyebrow">CONTACT</p>
        <h1 className="mt-4 text-[26px] font-semibold leading-[1.55] text-ink sm:text-[36px]">با ما در تماس باشید</h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-muted">
          برای مشاوره خرید، پیگیری سفارش یا هر پرسشی درباره چرم و محصولات ماجوری، از راه‌های زیر با ما در ارتباط
          باشید. هر پیام را خودمان می‌خوانیم و پاسخ می‌دهیم.
        </p>
      </header>

      <div className="mt-12 grid gap-12 border-b border-line pb-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <section aria-labelledby="contact-info-title">
          <h2 id="contact-info-title" className="text-[15px] font-semibold text-ink">
            اطلاعات تماس
          </h2>

          <ul className="mt-6 space-y-6">
            <li className="flex items-start gap-4">
              <Phone size={17} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <div>
                <p className="text-[11px] tracking-[0.14em] text-muted">تلفن بوتیک</p>
                <a href={`tel:${SITE.phoneRaw}`} dir="ltr" className="mt-1 block text-[13px] text-ink hover:text-muted">
                  {SITE.phone}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <Mail size={17} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <div>
                <p className="text-[11px] tracking-[0.14em] text-muted">ایمیل</p>
                <a href={`mailto:${SITE.email}`} dir="ltr" className="mt-1 block text-[13px] text-ink hover:text-muted">
                  {SITE.email}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <MapPin size={17} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <div>
                <p className="text-[11px] tracking-[0.14em] text-muted">نشانی بوتیک</p>
                <p className="mt-1 text-[13px] leading-7 text-ink">{SITE.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-4">
              <Clock size={17} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <div>
                <p className="text-[11px] tracking-[0.14em] text-muted">ساعات پاسخ‌گویی</p>
                <p className="mt-1 text-[13px] leading-7 text-ink">{SITE.hours}</p>
              </div>
            </li>
          </ul>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-[11px] tracking-[0.14em] text-muted">ما را دنبال کنید</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-line px-3.5 py-1.5 text-[11.5px] text-ink transition-colors hover:border-ink hover:bg-cream-100"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div className="mt-8 bg-cream-50 p-6">
            <p className="text-[12px] font-medium text-ink">مشاوره پیش از خرید</p>
            <p className="mt-2 text-[11.5px] leading-7 text-muted">
              اگر بین دو مدل کیف یا سایز کفش شک دارید، عکس استایل یا لباس‌های همیشگی خود را برای ما بفرستید؛
              پیشنهاد دقیق‌تری می‌دهیم.
            </p>
            <Link href="/shop" className="mt-4 inline-block text-[11.5px] text-ink underline underline-offset-4 hover:text-muted">
              مشاهده محصولات فروشگاه
            </Link>
          </div>
        </section>

        <section aria-labelledby="contact-form-title">
          <h2 id="contact-form-title" className="text-[15px] font-semibold text-ink">
            ارسال پیام
          </h2>
          <p className="mt-2 text-[11.5px] leading-7 text-muted">
            فرم زیر را پر کنید؛ پاسخ ما حداکثر تا یک روز کاری به ایمیل شما ارسال می‌شود.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
      </div>

      <section className="py-16 sm:py-20" aria-labelledby="faq-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-title" className="mt-3 text-[20px] font-semibold text-ink sm:text-[25px]">
              سوالات متداول
            </h2>
            <p className="mt-3 max-w-sm text-[12px] leading-7 text-muted">
              پاسخ پرتکرارترین پرسش‌های مشتریان ماجوری درباره ارسال، بازگشت کالا، نگهداری چرم، سایز و پرداخت.
            </p>
          </div>

          <div className="border-t border-line">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[13px] font-medium text-ink transition-colors hover:text-muted [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span className="shrink-0 text-ink-700">
                    <Plus size={15} strokeWidth={1.5} className="group-open:hidden" />
                    <Minus size={15} strokeWidth={1.5} className="hidden group-open:block" />
                  </span>
                </summary>
                <p className="pb-6 pl-1 pr-0 text-[12.5px] leading-8 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
