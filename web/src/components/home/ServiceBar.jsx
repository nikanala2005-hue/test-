import { Headphones, RefreshCcw, ShieldCheck, Truck } from 'lucide-react';
import { useContent } from '../../context/ContentContext.jsx';

const icons = { truck: Truck, refresh: RefreshCcw, shield: ShieldCheck, headset: Headphones };

export default function ServiceBar() {
  const { content } = useContent();
  const services = content?.services || [];

  if (!services.length) return null;

  return (
    <section aria-label="مزایای خرید" className="border-b border-line bg-white">
      <div className="container-x grid grid-cols-2 divide-x divide-line lg:grid-cols-4">
        {services.map((service, index) => {
          const Icon = icons[service.icon] || Truck;
          return (
            <div
              key={`${service.title}-${index}`}
              className="flex items-center gap-2.5 px-3 py-4 lg:justify-center lg:gap-3 lg:px-6 lg:py-5"
            >
              <Icon className="h-6 w-6 shrink-0 text-ink" strokeWidth={1.3} />
              <div>
                <p className="text-[11.5px] font-bold leading-5 text-ink lg:text-[12.5px]">{service.title}</p>
                <p className="text-[10px] leading-4 text-muted lg:text-[11px]">{service.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
