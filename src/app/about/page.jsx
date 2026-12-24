import Link from 'next/link';
import { CheckIcon, HeadsetIcon, ShieldIcon, TruckIcon } from '@/components/Icons';

export const metadata = { title: 'درباره ما | حالاچین' };

const VALUES = [
  { icon: ShieldIcon, title: 'اصالت کالا', text: 'همه محصولات از نمایندگی‌های معتبر تأمین می‌شوند.' },
  { icon: TruckIcon, title: 'ارسال مطمئن', text: 'بسته‌بندی حرفه‌ای و پیگیری آنلاین سفارش.' },
  { icon: HeadsetIcon, title: 'پشتیبانی انسانی', text: 'مشاوره تخصصی انتخاب سایز و مدل.' },
  { icon: CheckIcon, title: 'بازگشت آسان', text: 'هفت روز فرصت بازگشت بدون قید و شرط.' },
];

export default function AboutPage() {
  return (
    <div className="shell py-6">
      <div className="grid items-center gap-6 rounded-2xl bg-soft p-6 sm:p-9 lg:grid-cols-2">
        <div>
          <h1 className="text-2xl font-black leading-10 text-ink">داستان حالاچین</h1>
          <p className="mt-3 text-xs leading-7 text-muted">
            حالاچین با هدف ساده‌ای شروع شد: خرید کیف و کفش اورجینال باید آسان، مطمئن و لذت‌بخش باشد. از سال ۱۳۹۴ تا
            امروز بیش از ۱۲ هزار مشتری از ما خرید کرده‌اند و همچنان روی کیفیت و پشتیبانی تمرکز داریم.
          </p>
          <p className="mt-3 text-xs leading-7 text-muted">
            تیم ما هر محصول را پیش از عرضه بررسی می‌کند؛ از دوخت و جنس چرم تا فرم قالب کفش. اگر در انتخاب سایز یا
            استایل شک دارید، کارشناسان ما کنار شما هستند.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/shop" className="btn-primary text-xs">
              مشاهده محصولات
            </Link>
            <Link href="/contact" className="btn-ghost text-xs">
              تماس با ما
            </Link>
          </div>
        </div>
        <img src="/images/banner-luxury.jpg" alt="کیف لوکس" className="h-56 w-full rounded-2xl object-cover lg:h-72" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((value) => (
          <div key={value.title} className="card p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <value.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-sm font-extrabold text-ink">{value.title}</h2>
            <p className="mt-1.5 text-[11px] leading-6 text-muted">{value.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'سال تجربه', value: '۱۰+' },
          { label: 'مشتری راضی', value: '۱۲ هزار+' },
          { label: 'مدل کالا', value: '۴۵۰+' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-navy p-5 text-center text-white">
            <p className="text-xl font-black">{stat.value}</p>
            <p className="mt-1 text-[11px] text-white/70">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
