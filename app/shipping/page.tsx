import type { Metadata } from "next";
import { ContentPage, Section } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "ارسال و پرداخت",
  description: "روش‌های ارسال، زمان تحویل، هزینه‌ها و وضعیت درگاه پرداخت فروشگاه PaperNest.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <ContentPage
      breadcrumb="ارسال و پرداخت"
      title="ارسال و پرداخت"
      description="همه چیز درباره زمان تحویل، هزینه ارسال و روش‌های پرداخت."
    >
      <Section title="روش‌های ارسال">
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full text-[12px]">
            <thead className="bg-cream/70 text-muted">
              <tr>
                <th className="px-3 py-2 text-right font-medium">روش</th>
                <th className="px-3 py-2 text-right font-medium">زمان تحویل</th>
                <th className="px-3 py-2 text-right font-medium">هزینه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="px-3 py-2">پست پیشتاز</td>
                <td className="px-3 py-2 text-muted">۲ تا ۴ روز کاری</td>
                <td className="px-3 py-2">۴۵٬۰۰۰ تومان — رایگان بالای ۱ میلیون</td>
              </tr>
              <tr>
                <td className="px-3 py-2">تیپاکس</td>
                <td className="px-3 py-2 text-muted">۱ تا ۲ روز کاری</td>
                <td className="px-3 py-2">پس‌کرایه</td>
              </tr>
              <tr>
                <td className="px-3 py-2">تحویل حضوری (تهران)</td>
                <td className="px-3 py-2 text-muted">همان روز پس از آماده‌سازی</td>
                <td className="px-3 py-2">رایگان</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="پرداخت">
        <p id="payment">
          درگاه پرداخت آنلاین فروشگاه در حال راه‌اندازی است و هنوز فعال نشده؛ بنابراین هیچ پرداخت آنلاینی در حال حاضر انجام
          نمی‌شود و هیچ پرداخت موفقی شبیه‌سازی نمی‌شود. سفارش‌های ثبت‌شده با روش «پرداخت هنگام تحویل / هماهنگی تلفنی» توسط
          کارشناسان پیگیری می‌شوند.
        </p>
      </Section>

      <Section title="بسته‌بندی">
        <p>
          تمام سفارش‌ها با بسته‌بندی مقاوم و مواد بازیافتی‌پذیر ارسال می‌شوند. محصولات شکستنی با لایه محافظ اضافه
          بسته‌بندی می‌شوند.
        </p>
      </Section>
    </ContentPage>
  );
}
