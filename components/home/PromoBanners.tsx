import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Banner = {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  theme: string;
};

const THEMES: Record<string, string> = {
  pink: "bg-gradient-to-l from-pink-soft via-white to-pink-soft/40",
  turquoise: "bg-gradient-to-l from-turquoise-soft via-white to-turquoise-soft/40",
  yellow: "bg-gradient-to-l from-yellow/30 via-white to-yellow/20",
  blue: "bg-gradient-to-l from-blue-soft via-white to-blue-soft/40",
};

export function PromoBanners({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <section className="container-page mt-10">
      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <Link
            key={b.id}
            href={b.ctaHref}
            className={`group relative flex min-h-[190px] items-center overflow-hidden rounded-[24px] ${
              THEMES[b.theme] ?? THEMES.pink
            } p-6 transition hover:shadow-soft md:min-h-[220px] md:p-7`}
          >
            <div className="relative z-10 max-w-[58%]">
              <h3 className="text-lg font-extrabold leading-8 text-ink md:text-xl">{b.title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted md:text-[13px]">{b.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-primary shadow-sm transition group-hover:gap-2.5">
                {b.ctaLabel}
                <ArrowLeft size={14} />
              </span>
            </div>
            <img
              src={b.image}
              alt={b.title}
              width={640}
              height={480}
              loading="lazy"
              className="absolute -left-4 bottom-0 h-[150px] w-[46%] rounded-tl-[24px] object-cover transition duration-500 group-hover:scale-105 md:h-[190px]"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
