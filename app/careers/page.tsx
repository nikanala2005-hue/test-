import type { Metadata } from "next";
import { ContentPage, Section } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "فرصت‌های شغلی",
  description: "موقعیت‌های شغلی باز در تیم PaperNest؛ از پشتیبانی مشتری تا تولید محتوا.",
  alternates: { canonical: "/careers" },
};

const JOBS = [
  { title: "کارشناس پشتیبانی مشتری (تمام‌وقت)", place: "تهران / دورکاری", text: "پاسخگویی به سوالات محصولات، پیگیری سفارش‌ها و هماهنگی بازگشت کالا." },
  { title: "کارشناس محتوا و شبکه‌های اجتماعی", place: "دورکاری", text: "تولید محتوای فارسی درباره لوازم تحریر، هنر و سازمان‌دهی برای وبلاگ و اینستاگرام." },
  { title: "انباردار و بسته‌بند", place: "تهران", text: "کنترل موجودی، بسته‌بندی سفارش‌ها و آماده‌سازی برای ارسال." },
];

export default function CareersPage() {
  return (
    <ContentPage
      breadcrumb="فرصت‌های شغلی"
      title="فرصت‌های شغلی"
      description="اگر عاشق لوازم تحریر و ساختن تجربه‌های خوب برای مشتری هستید، جای شما اینجاست."
    >
      <div className="space-y-2.5">
        {JOBS.map((j) => (
          <div key={j.title} className="rounded-2xl border border-line p-4">
            <p className="text-[13px] font-bold text-ink">{j.title}</p>
            <p className="mt-0.5 text-[11px] text-primary">{j.place}</p>
            <p className="mt-1.5 text-[12.5px] leading-7 text-muted">{j.text}</p>
          </div>
        ))}
      </div>
      <Section title="ارسال رزومه">
        <p>
          رزومه خود را به آدرس{" "}
          <a href="mailto:jobs@papernest.ir" className="font-semibold text-primary hover:underline" dir="ltr">
            jobs@papernest.ir
          </a>{" "}
          با ذکر عنوان شغلی ارسال کنید. همه رزومه‌ها بررسی می‌شوند.
        </p>
      </Section>
    </ContentPage>
  );
}
