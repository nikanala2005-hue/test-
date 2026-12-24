import Link from 'next/link';

export default function SectionHeading({ title, subtitle, href, linkLabel = 'مشاهده همه' }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="section-title">
          <span className="h-6 w-1.5 rounded-full bg-brand" />
          {title}
        </h2>
        {subtitle ? <p className="mt-2 text-xs leading-6 text-muted">{subtitle}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="shrink-0 text-xs font-bold text-brand transition hover:opacity-80">
          {linkLabel} ←
        </Link>
      ) : null}
    </div>
  );
}
