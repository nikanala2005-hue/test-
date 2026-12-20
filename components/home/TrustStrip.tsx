import { BadgeCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const items = [
  { icon: ShieldCheck, title: "پرداخت امن و مطمئن", desc: "درگاه بانکی معتبر" },
  { icon: Truck, title: "ارسال سریع", desc: "به سراسر کشور" },
  { icon: RotateCcw, title: "بازگشت آسان", desc: "تا ۷ روز" },
  { icon: BadgeCheck, title: "ضمانت اصالت", desc: "کالای اورجینال" },
];

export function TrustStrip() {
  return (
    <section className="container-page mt-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-white px-3 py-3 sm:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-primary">
              <Icon size={17} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-ink">{title}</p>
              <p className="truncate text-[10px] text-muted">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
