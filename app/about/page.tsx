import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Heart, Palette, Sparkles, Truck } from "lucide-react";
import { ContentPage, Section } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "درباره PaperNest",
  description: "داستان PaperNest؛ فروشگاه آنلاین کاغذ و لوازم تحریر با تمرکز بر کیفیت، طراحی و تجربه خرید فارسی.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ContentPage
      breadcrumb="درباره ما"
      title="درباره PaperNest"
      description="ما باور داریم لوازم تحریر فقط ابزار نیست؛ شروع یک ایده است. PaperNest با همین باور ساخته شد."
    >
      <Section title="داستان ما">
        <p>
          PaperNest از یک دفتر کوچک شروع شد؛ دفتری که هر روز پر از ایده‌های نیمه‌کاره بود. متوجه شدیم پیدا کردن لوازم
          تحریر باکیفیت، زیبا و مناسب قیمت در ایران سخت‌تر از آن است که باید باشد. پس تصمیم گرفتیم فروشگاهی بسازیم که
          هم انتخاب را آسان کند و هم تجربه خرید را لذت‌بخش.
        </p>
        <p>
          امروز PaperNest مجموعه‌ای از دفترها، نوشت‌افزار، لوازم هنری، لوازم مدرسه و اداری را برای دانش‌آموزان،
          دانشجویان، هنرمندان، معلمان و کارمندان فراهم می‌کند.
        </p>
      </Section>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { icon: BadgeCheck, title: "کیفیت تضمین‌شده", text: "همه محصولات پیش از ارسال بررسی و بسته‌بندی می‌شوند." },
          { icon: Palette, title: "انتخاب رنگارنگ", text: "کالکشن‌های فصلی و محصولات خلاقانه برای هر سلیقه." },
          { icon: Truck, title: "ارسال سراسری", text: "ارسال سریع به تمام شهرهای ایران با پست پیشتاز." },
          { icon: Heart, title: "پشتیبانی واقعی", text: "تیم پشتیبانی ما در تمام ساعات پاسخگوی شماست." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-line p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-primary">
              <Icon size={17} />
            </span>
            <p className="mt-2 text-[13px] font-bold text-ink">{title}</p>
            <p className="mt-1 text-[12px] leading-6 text-muted">{text}</p>
          </div>
        ))}
      </div>

      <Section title="ارزش‌های ما">
        <p>
          شفافیت در قیمت و موجودی، احترام به وقت مشتری، و انتخاب محصولاتی که خودمان هم با آن‌ها کار می‌کنیم. هیچ محصولی
          را بدون بررسی کیفیت در فروشگاه قرار نمی‌دهیم.
        </p>
      </Section>

      <Section title="با ما در تماس باشید">
        <p>
          برای همکاری، پیشنهاد یا هر سوالی می‌توانید از{" "}
          <Link href="/contact" className="font-semibold text-primary hover:underline">
            صفحه تماس با ما
          </Link>{" "}
          استفاده کنید یا به{" "}
          <Link href="/partnership" className="font-semibold text-primary hover:underline">
            همکاری با ما
          </Link>{" "}
          سر بزنید.
        </p>
      </Section>

      <p className="flex items-center gap-1.5 rounded-xl bg-cream px-3 py-2 text-[11px] text-muted">
        <Sparkles size={13} className="text-primary" /> انتخاب هوشمندانه برای ایده‌های خلاقانه
      </p>
    </ContentPage>
  );
}
