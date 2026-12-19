import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'مشاهده همه',
  tone = 'light',
  align = 'between',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  tone?: 'light' | 'dark';
  align?: 'between' | 'center';
}) {
  const dark = tone === 'dark';
  return (
    <div
      className={
        align === 'center'
          ? 'mb-10 text-center'
          : 'mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between'
      }
    >
      <div>
        {eyebrow ? <p className={`eyebrow ${dark ? 'text-cream-300/70' : ''}`}>{eyebrow}</p> : null}
        <h2 className={`mt-2 text-[22px] font-semibold sm:text-[27px] ${dark ? 'text-cream-100' : 'text-ink'}`}>
          {title}
        </h2>
        {description ? (
          <p className={`mt-2 max-w-xl text-[12.5px] leading-7 ${dark ? 'text-cream-300/70' : 'text-muted'}`}>
            {description}
          </p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className={`group inline-flex items-center gap-2 text-[12px] ${
            dark ? 'text-cream-200 hover:text-white' : 'text-ink hover:text-muted'
          }`}
        >
          {linkLabel}
          <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}
