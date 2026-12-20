import { BadgeCheck, Truck, ShieldCheck, RotateCcw, Headphones } from 'lucide-react';

const ITEMS = [
  { icon: BadgeCheck, title: 'کیفیت ممتاز', sub: 'ضمانت اصالت کالا' },
  { icon: Truck, title: 'ارسال سریع', sub: 'به سراسر کشور' },
  { icon: ShieldCheck, title: 'پرداخت امن', sub: 'و مطمئن' },
  { icon: RotateCcw, title: 'بازگشت آسان', sub: 'کالا تا ۳۰ روز' },
  { icon: Headphones, title: 'تخصص و تجربه', sub: 'در کنار شما' },
];

export default function TrustBar() {
  return (
    <section className="trust" aria-label="مزایای خرید از اتو درایو">
      <div className="container">
        <div className="trust-inner">
          {ITEMS.map(({ icon: Icon, title, sub }) => (
            <div className="trust-item" key={title}>
              <Icon size={26} strokeWidth={1.5} />
              <div>
                <div>{title}</div>
                <div style={{ color: '#9a9a9a', fontSize: 11.5 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
