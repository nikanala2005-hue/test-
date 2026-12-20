import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = "مشاهده همه",
  className,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-3", className)}>
      <div>
        <h2 className="section-title flex items-center gap-2">
          <span className="h-5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-xs text-muted sm:text-sm">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition hover:gap-2"
        >
          {linkLabel}
          <ArrowLeft size={14} />
        </Link>
      )}
    </div>
  );
}
