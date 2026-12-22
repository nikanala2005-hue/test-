import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, CreditCard, Wallet, Banknote, ShieldCheck, Pin } from 'lucide-react';
import Logo from './Logo.jsx';
import { footerColumns } from '../../lib/nav.js';
import { useContent } from '../../context/ContentContext.jsx';

const socials = [
  { label: 'اینستاگرام', Icon: Instagram, href: 'https://instagram.com' },
  { label: 'پینترست', Icon: Pin, href: 'https://pinterest.com' },
  { label: 'یوتیوب', Icon: Youtube, href: 'https://youtube.com' },
  { label: 'فیسبوک', Icon: Facebook, href: 'https://facebook.com' },
];

const payments = [
  { label: 'کارت بانکی', Icon: CreditCard },
  { label: 'شتاب', Icon: Banknote },
  { label: 'کیف پول', Icon: Wallet },
  { label: 'پرداخت امن', Icon: ShieldCheck },
];

export default function Footer() {
  const { content } = useContent();

  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-[12px] leading-6 text-white/60">
            {content?.footer?.description || ''}
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socials.map(({ label, Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-lime hover:text-lime"
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            ))}
          </div>
        </div>

        {footerColumns.map((column) => (
          <div key={column.title}>
            <h3 className="mb-3 text-[12.5px] font-bold text-white">{column.title}</h3>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-[11.5px] text-white/60 transition-colors hover:text-lime">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-3 text-[12.5px] font-bold text-white">روش‌های پرداخت</h3>
          <div className="grid grid-cols-2 gap-2">
            {payments.map(({ label, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 rounded-[5px] bg-white px-2 py-1.5 text-ink"
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span className="text-[10px] font-semibold">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10.5px] leading-5 text-white/45">
            درگاه پرداخت آنلاین هنوز متصل نشده است؛ سفارش‌ها در حالت آزمایشی ثبت می‌شوند.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-[11px] text-white/50 sm:flex-row">
          <p>{content?.footer?.copyright || '© ۲۰۲۶ STRIDE SNEAKERS. تمامی حقوق محفوظ است.'}</p>
          <Link to="/track" className="transition-colors hover:text-lime">
            پیگیری سفارش
          </Link>
        </div>
      </div>
    </footer>
  );
}
