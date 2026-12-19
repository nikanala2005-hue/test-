import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

type BannerItem = {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
};

export function EditorialBanners({ banners }: { banners: BannerItem[] }) {
  if (!banners.length) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {banners.map((banner) => (
        <Link
          key={banner.id}
          href={banner.ctaHref}
          className="group relative block overflow-hidden bg-ink-900"
        >
          <div className="aspect-[4/5] w-full sm:aspect-[5/4] md:aspect-[4/5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.image}
              alt={banner.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxe group-hover:scale-[1.06]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
            <p className="text-[10px] tracking-[0.3em] text-cream-200/80">{banner.subtitle}</p>
            <h3 className="mt-3 text-[24px] font-semibold text-cream-100 sm:text-[28px]">{banner.title}</h3>
            <span className="mt-6 inline-flex items-center gap-2 border-b border-cream-100/50 pb-1 text-[12px] text-cream-100 transition-colors group-hover:border-cream-100">
              {banner.ctaLabel}
              <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
