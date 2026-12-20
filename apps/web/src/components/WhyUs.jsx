import { BadgeCheck, Boxes, Headset, Gift } from 'lucide-react';

const ITEMS = [
  { icon: BadgeCheck, title: 'ضمانت اصالت کالا', sub: 'قطعات اصل با گارانتی کتبی' },
  { icon: Boxes, title: 'هزاران محصول', sub: 'از بیش از ۲۰ برند معتبر' },
  { icon: Headset, title: 'پشتیبانی اختصاصی', sub: 'مشاوره تخصصی انتخاب قطعه' },
  { icon: Gift, title: 'باشگاه مشتریان', sub: 'پاداش وفاداری در هر خرید' },
];

export default function WhyUs() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head section-head--center">
          <h2 className="title-with-dashes">چرا اتو درایو؟</h2>
        </div>
        <div className="why-grid">
          {ITEMS.map(({ icon: Icon, title, sub }) => (
            <div className="why-item" key={title}>
              <div className="why-icon">
                <Icon size={21} strokeWidth={1.6} />
              </div>
              <div>
                <div className="why-title">{title}</div>
                <div className="why-sub">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
