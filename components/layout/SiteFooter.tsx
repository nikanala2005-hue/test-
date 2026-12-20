import Link from "next/link";
import { BadgeCheck, CreditCard, Instagram, Mail, MapPin, Phone, Send, ShieldCheck, Truck, Youtube } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { FOOTER_LINKS } from "@/lib/nav";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="container-page grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">
            انتخاب هوشمندانه برای ایده‌های خلاقانه — PaperNest فروشگاه تخصصی کاغذ و لوازم تحریر برای دانش‌آموزان،
            هنرمندان، معلمان و عاشقان نوشتن است.
          </p>

          <div className="mt-5 space-y-2 text-sm text-white/75">
            <p className="flex items-center gap-2">
              <Phone size={15} className="text-turquoise" /> ۰۲۱-۹۱۰۰۱۲۳۴ (۲۴ ساعته)
            </p>
            <p className="flex items-center gap-2">
              <Mail size={15} className="text-turquoise" /> support@papernest.ir
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={15} className="text-turquoise" /> تهران، خیابان ولیعصر، پلاک ۱۲
            </p>
          </div>

          <div className="mt-5 flex items-center gap-2">
            {[
              { icon: Instagram, label: "اینستاگرام", href: "https://instagram.com" },
              { icon: Send, label: "تلگرام", href: "https://telegram.org" },
              { icon: Youtube, label: "یوتیوب", href: "https://youtube.com" },
            ].map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-primary-soft"
              >
                <Icon size={16} />
              </a>
            ))}
            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="پینترست"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold transition hover:bg-primary-soft"
            >
              P
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تیک‌تاک"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold transition hover:bg-primary-soft"
            >
              T
            </a>
          </div>
        </div>

        {Object.values(FOOTER_LINKS).map((column) => (
          <div key={column.title}>
            <h3 className="mb-4 text-sm font-bold text-white">{column.title}</h3>
            <ul className="space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[13px] text-white/70 transition hover:text-yellow">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/70">
            <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <ShieldCheck size={14} className="text-turquoise" /> پرداخت امن
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <Truck size={14} className="text-yellow" /> ارسال سریع
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <BadgeCheck size={14} className="text-pink" /> ضمانت اصالت کالا
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <CreditCard size={14} className="text-blue-soft" /> درگاه پرداخت: در حال راه‌اندازی
            </span>
          </div>
          <p className="text-[11px] text-white/50">
            © ۱۴۰۴ PaperNest — تمام حقوق محفوظ است. ساخته‌شده با عشق برای عاشقان لوازم تحریر.
          </p>
        </div>
      </div>
    </footer>
  );
}
