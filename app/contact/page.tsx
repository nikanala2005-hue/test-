import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContentPage } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با فروشگاه PaperNest: تلفن پشتیبانی ۲۴ ساعته، ایمیل و آدرس دفتر.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <ContentPage
      breadcrumb="تماس با ما"
      title="تماس با ما"
      description="تیم PaperNest هر روز هفته پاسخگوی سوال‌های شماست؛ از انتخاب محصول تا پیگیری سفارش."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { icon: Phone, title: "تلفن پشتیبانی", value: "۰۲۱-۹۱۰۰۱۲۳۴", href: "tel:+982191001234", note: "۲۴ ساعته، ۷ روز هفته" },
          { icon: Mail, title: "ایمیل", value: "support@papernest.ir", href: "mailto:support@papernest.ir", note: "پاسخ حداکثر تا ۲۴ ساعت" },
          { icon: MessageCircle, title: "پیام‌رسان", value: "@papernest_support", href: "https://t.me/", note: "تلگرام و واتساپ" },
          { icon: MapPin, title: "آدرس دفتر", value: "تهران، خیابان ولیعصر، پلاک ۱۲", href: undefined, note: "شنبه تا پنجشنبه ۹ تا ۱۸" },
        ].map(({ icon: Icon, title, value, href, note }) => (
          <div key={title} className="rounded-2xl border border-line p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary">
              <Icon size={17} />
            </span>
            <p className="mt-2 text-[11px] text-muted">{title}</p>
            {href ? (
              <a href={href} className="mt-0.5 block text-[13px] font-bold text-ink hover:text-primary" dir={title === "ایمیل" ? "ltr" : undefined}>
                {value}
              </a>
            ) : (
              <p className="mt-0.5 text-[13px] font-bold text-ink">{value}</p>
            )}
            <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
              <Clock size={11} /> {note}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-cream/70 p-4">
        <h2 className="text-sm font-bold text-ink">پیش از تماس</h2>
        <p className="mt-1.5 text-[12.5px] leading-7 text-muted">
          بسیاری از پرسش‌ها در صفحه سوالات متداول پاسخ داده شده‌اند. برای پیگیری سفارش، شماره سفارش خود را آماده داشته
          باشید تا سریع‌تر راهنمایی شوید.
        </p>
      </div>
    </ContentPage>
  );
}
