import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function SectionHeader({ title, href, linkLabel = 'مشاهده همه', action }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="section-title">{title}</h2>
      {action ||
        (href ? (
          <Link
            to={href}
            className="group inline-flex items-center gap-1.5 text-[12px] font-medium text-ink transition-colors hover:text-lime-dark"
          >
            {linkLabel}
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          </Link>
        ) : null)}
    </div>
  );
}
