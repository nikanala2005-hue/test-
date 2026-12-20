import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="PaperNest — کاغذ و لوازم تحریر" className={cn("flex items-center gap-2.5", className)}>
      <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-soft to-pink shadow-soft">
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
          <path d="M6 22c3.6 2.6 8 2.6 10 0 2 2.6 6.4 2.6 10 0" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 20V9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 12.5 9.5 9v6.5L16 18.5 22.5 15.5V9L16 12.5Z" fill="white" fillOpacity="0.92" />
          <circle cx="24.5" cy="8" r="2" fill="#FFD95B" />
          <circle cx="8" cy="7" r="1.4" fill="#C9F0EF" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={cn("block text-[11px] font-medium", light ? "text-white/70" : "text-muted")}>
          کاغذ و لوازم تحریر
        </span>
        <span className={cn("block text-lg font-extrabold tracking-tight", light ? "text-white" : "text-primary")} dir="ltr">
          PaperNest
        </span>
      </span>
    </Link>
  );
}
