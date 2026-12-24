import ContactForm from '@/components/ContactForm';
import { HeadsetIcon, ShieldIcon, TruckIcon } from '@/components/Icons';

export const metadata = { title: 'تماس با ما | حالاچین' };

const CHANNELS = [
  { icon: HeadsetIcon, title: 'تلفن پشتیبانی', value: '۰۲۱-۹۱۰۰۲۲۳۳', hint: 'هر روز ۹ تا ۲۱' },
  { icon: ShieldIcon, title: 'ایمیل', value: 'info@halachin.ir', hint: 'پاسخ تا ۲۴ ساعت' },
  { icon: TruckIcon, title: 'آدرس', value: 'تهران، ولیعصر، پلاک ۱۲۰۴', hint: 'شنبه تا پنجشنبه' },
];

export default function ContactPage() {
  return (
    <div className="shell py-6">
      <div className="mb-6">
        <h1 className="text-xl font-black text-ink sm:text-2xl">تماس با ما</h1>
        <p className="mt-1.5 text-xs text-muted">سؤال یا پیشنهادی دارید؟ تیم پشتیبانی حالاچین پاسخ می‌دهد.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <div className="space-y-3">
          {CHANNELS.map((channel) => (
            <div key={channel.title} className="card flex items-start gap-3 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <channel.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-ink">{channel.title}</p>
                <p className="mt-1 text-xs text-ink/80" dir={channel.title === 'ایمیل' ? 'ltr' : undefined}>
                  {channel.value}
                </p>
                <p className="mt-0.5 text-[10px] text-muted">{channel.hint}</p>
              </div>
            </div>
          ))}
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
