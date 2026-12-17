import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import { studio } from '../data/content'

const content = {
  privacy: {
    title: 'سیاست حفظ حریم خصوصی',
    updated: 'آخرین به‌روزرسانی: ۱۱ آذر ۱۴۰۵',
    sections: [
      {
        heading: 'اطلاعاتی که گردآوری می‌کنیم',
        text: 'هنگامی که درخواست پروژه‌ای را ارسال می‌کنید، مشخصاتی را که خودتان فراهم می‌آورید دریافت می‌کنیم؛ شامل نام، نشانی رایانامه، شماره تماس، موقعیت پروژه، نوع پروژه، بازه بودجه و متن پیام. هیچ اطلاعاتی گردآوری نمی‌شود که خودتان انتخاب نکرده باشید.',
      },
      {
        heading: 'نحوه استفاده از اطلاعات شما',
        text: 'از مشخصات شما تنها برای پاسخ‌گویی به درخواست‌تان و، در صورت پیشرفت پروژه، برای آماده‌سازی پیشنهادها و قراردادها استفاده می‌شود. اطلاعات شخصی هرگز فروخته نمی‌شود و برای مقاصد بازاریابی در اختیار اشخاص ثالث قرار نمی‌گیرد.',
      },
      {
        heading: 'ذخیره‌سازی و نگهداری',
        text: 'درخواست‌ها به‌مدت سه سال نگهداری می‌شوند، مگر آنکه پیش از این مدت از ما حذفشان را بخواهید. در این محیط نمایشی، درخواست‌ها به‌صورت محلی در مرورگر شما ذخیره می‌شوند و به هیچ سروری ارسال نمی‌گردند.',
      },
      {
        heading: 'حقوق شما',
        text: 'می‌توانید هر زمان با نوشتن به نشانی ' + studio.email + ' نسخه‌ای از اطلاعات خود را درخواست کنید، از ما بخواهید آن‌ها را اصلاح کنیم یا به‌طور کامل حذفشان کنیم.',
      },
    ],
  },
  terms: {
    title: 'شرایط استفاده از خدمات',
    updated: 'آخرین به‌روزرسانی: ۱۱ آذر ۱۴۰۵',
    sections: [
      {
        heading: 'استفاده از این وب‌سایت',
        text: 'این وب‌سایت برای اطلاع‌رسانی درباره آرکووا و کارهای آن ارائه شده است. می‌توانید صفحات را مشاهده، دانلود و برای استفاده شخصی چاپ کنید؛ اما بازتولید تجاری محتوا بدون اجازه کتبی مجاز نیست.',
      },
      {
        heading: 'اطلاعات پروژه‌ها',
        text: 'شرح پروژه‌های تکمیل‌شده، آمار و تصاویر جنبه شاخص و راهنما دارند. هر مأموریت به‌موجب توافق‌نامه کتبی جداگانه‌ای تنظیم می‌شود که دامنه کار، زمان‌بندی، حق‌الزحمه و مسئولیت‌ها را مشخص می‌کند.',
      },
      {
        heading: 'مالکیت فکری',
        text: 'تمام نقشه‌ها، عکس‌ها، متن‌ها و نشان‌های موجود در این سایت متعلق به آرکووا یا دارندگان مجوز آن‌هاست و تصاویر تحت مجوز به کار رفته‌اند.',
      },
      {
        heading: 'تماس با ما',
        text: 'پرسش‌های مربوط به این شرایط را می‌توانید از طریق ' + studio.email + ' یا به نشانی ' + studio.address.join('، ') + ' مطرح کنید.',
      },
    ],
  },
}

export default function Legal({ type }) {
  const data = content[type] || content.privacy

  return (
    <>
      <PageMeta
        title={`${data.title} — معماری و ساخت‌وساز ARCOVA`}
        description={`${data.title} آرکووا؛ معماری و ساخت‌وساز.`}
      />
      <PageHero
        label="اسناد حقوقی"
        title={data.title}
        description={data.updated}
        image="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2200&q=80"
      />
      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 lg:col-start-3">
            <div className="space-y-10">
              {data.sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="font-display text-2xl font-medium leading-[1.5] text-ink">{section.heading}</h2>
                  <p className="mt-3 text-[15px] leading-[1.9] text-ink/65">{section.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
