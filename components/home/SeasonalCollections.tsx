import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { SectionHeader } from "@/components/home/SectionHeader";

type Collection = { id: string; title: string; subtitle: string; href: string; image: string };

export function SeasonalCollections({ collections }: { collections: Collection[] }) {
  if (collections.length === 0) return null;
  const [first, ...rest] = collections;

  return (
    <section className="container-page mt-12">
      <SectionHeader title="پیشنهادهای ویژه برای شما" subtitle="کالکشن‌های فصلی و دست‌چین‌شده PaperNest" href="/products" />

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={first.href}
          className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[24px] bg-navy p-6 text-white md:min-h-[340px]"
        >
          <img
            src={first.image}
            alt={first.title}
            width={900}
            height={700}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-transparent" />
          <div className="relative">
            <span className="chip mb-3 bg-white/20 text-white backdrop-blur">
              <Sparkles size={12} /> کالکشن ویژه
            </span>
            <h3 className="text-xl font-extrabold md:text-2xl">{first.title}</h3>
            <p className="mt-1.5 max-w-sm text-xs text-white/80 md:text-sm">{first.subtitle}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-yellow transition group-hover:gap-3">
              مشاهده کالکشن <ArrowLeft size={14} />
            </span>
          </div>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          {rest.slice(0, 4).map((c) => (
            <Link
              key={c.id}
              href={c.href}
              className="group relative flex min-h-[120px] flex-col justify-end overflow-hidden rounded-[20px] bg-cream p-4 transition hover:shadow-soft md:min-h-[158px]"
            >
              <img
                src={c.image}
                alt={c.title}
                width={600}
                height={420}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/15 to-transparent" />
              <div className="relative text-white">
                <h4 className="text-sm font-bold md:text-[15px]">{c.title}</h4>
                <p className="mt-0.5 text-[10px] text-white/75 md:text-[11px]">{c.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
