import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, Section } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "راهنمای خرید",
  description: "مرحله به مرحله خرید از PaperNest: انتخاب محصول، افزودن به سبد، تسویه حساب و پیگیری سفارش.",
  alternates: { canonical: "/guide" },
};

const STEPS = [
  { title: "۱. انتخاب محصول", text: "از منوی دسته‌بندی‌ها یا نوار جستجو محصول مورد نظرتان را پیدا کنید. با فیلترها می‌توانید بر اساس قیمت، برند، رنگ و موجودی انتخاب کنید." },
  { title: "۲. افزودن به سبد خرید", text: "روی آیکن سبد خرید محصول بزنید یا در صفحه محصول، مدل و تعداد را انتخاب و «افزودن به سبد خرید» را بزنید." },
  { title: "۳. بازبینی سبد", text: "در صفحه سبد خرید تعداد اقلام را تغییر دهید، کد تخفیف را اعمال کنید و هزینه ارسال را ببینید." },
  { title: "۴. تسویه حساب", text: "اطلاعات مشتری، آدرس، روش ارسال و روش پرداخت را در چهار مرحله تکمیل کنید و سفارش را ثبت کنید." },
  { title: "۵. پیگیری سفارش", text: "پس از ثبت، شماره سفارش و کد رهگیری نمایش داده می‌شود. وضعیت سفارش را از صفحه پیگیری یا حساب کاربری ببینید." },
];

export default function GuidePage() {
  return (
    <ContentPage
      breadcrumb="راهنمای خرید"
      title="راهنمای خرید"
      description="در پنج مرحله ساده خرید خود را از PaperNest کامل کنید."
    >
      <div id="how" className="space-y-2.5">
        {STEPS.map((s) => (
          <div key={s.title} className="rounded-2xl border border-line p-4">
            <p className="text-[13px] font-bold text-primary">{s.title}</p>
            <p className="mt-1 text-[12.5px] leading-7 text-muted">{s.text}</p>
          </div>
        ))}
      </div>

      <Section title="روش‌های ارسال">
        <p>
          پست پیشتاز (۲ تا ۴ روز کاری)، تیپاکس (۱ تا ۲ روز کاری، پس‌کرایه) و تحویل حضوری در تهران. ارسال پست پیشتاز برای
          سفارش‌های بالای یک میلیون تومان رایگان است.
        </p>
      </Section>

      <Section title="نیاز به کمک دارید؟">
        <p>
          صفحه{" "}
          <Link href="/faq" className="font-semibold text-primary hover:underline">
            سوالات متداول
          </Link>{" "}
          و{" "}
          <Link href="/contact" className="font-semibold text-primary hover:underline">
            تماس با ما
          </Link>{" "}
          همیشه در دسترس شماست.
        </p>
      </Section>
    </ContentPage>
  );
}
