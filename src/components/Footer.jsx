'use client';

import Link from 'next/link';
import { useState } from 'react';
import { InstagramIcon, TelegramIcon, WhatsappIcon } from './Icons';

export default function Footer({ categories = [] }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const subscribe = async (event) => {
    event.preventDefault();
    setStatus('loading');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ثبت ایمیل ناموفق بود');
      setStatus('done');
      setMessage('عضویت شما ثبت شد. ممنون!');
      setEmail('');
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    }
  };

  return (
    <footer className="mt-16 bg-navy text-white/75">
      <div className="shell grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-base font-extrabold text-white">عضویت در خبرنامه</h3>
          <p className="mt-3 text-xs leading-6">
            برای دریافت تخفیف‌های ویژه و خبر محصولات جدید، ایمیل خود را وارد کنید.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ایمیل شما"
              aria-label="ایمیل برای خبرنامه"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
            />
            <button type="submit" disabled={status === 'loading'} className="btn-primary shrink-0 text-xs disabled:opacity-70">
              {status === 'loading' ? 'در حال ثبت' : 'عضویت'}
            </button>
          </form>
          {message ? (
            <p className={`mt-2 text-[11px] ${status === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>{message}</p>
          ) : null}

          <div className="mt-6 flex items-center gap-2">
            {[InstagramIcon, TelegramIcon, WhatsappIcon].map((Icon, index) => (
              <span
                key={index}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white/80"
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-white">لینک‌های سریع</h3>
          <ul className="mt-4 space-y-2.5 text-xs">
            {[
              { href: '/', label: 'خانه' },
              { href: '/shop', label: 'فروشگاه' },
              { href: '/blog', label: 'وبلاگ' },
              { href: '/about', label: 'درباره ما' },
              { href: '/contact', label: 'تماس با ما' },
              { href: '/account', label: 'حساب کاربری' },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-white">دسته‌بندی‌ها</h3>
          <ul className="mt-4 space-y-2.5 text-xs">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/shop?category=${category.slug}`} className="transition hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-lg font-black text-white">
              ح
            </span>
            <span className="text-lg font-black text-white">حالاچین</span>
          </div>
          <p className="mt-3 text-xs leading-6">
            فروشگاه اینترنتی کیف و کفش با تضمین اصالت کالا، ارسال سریع و امکان بازگشت هفت‌روزه.
          </p>
          <div className="mt-4 space-y-1.5 text-xs">
            <p>تهران، خیابان ولیعصر، پلاک ۱۲۰۴</p>
            <p dir="ltr" className="text-start">۰۲۱-۹۱۰۰۲۲۳۳</p>
            <p dir="ltr" className="text-start">info@halachin.ir</p>
          </div>
          <div className="mt-4 flex gap-2">
            {['نماد اعتماد', 'ساماندهی'].map((label) => (
              <span
                key={label}
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-center text-[9px] font-bold leading-4 text-white/70"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col items-center justify-between gap-2 py-4 text-[11px] sm:flex-row">
          <p>کلیه حقوق برای سایت حالاچین فروشگاه کیف و کفش محفوظ می‌باشد.</p>
          <p className="text-white/50">طراحی و توسعه با ❤️ در ایران</p>
        </div>
      </div>
    </footer>
  );
}
