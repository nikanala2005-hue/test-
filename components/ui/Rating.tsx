import { Star } from "lucide-react";
import { toFaDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = 14,
  showValue = true,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  showValue?: boolean;
  className?: string;
}) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5" aria-label={`امتیاز ${toFaDigits(value)} از ۵`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            className={cn(
              i <= rounded ? "fill-yellow text-yellow" : "fill-line text-line",
              rounded - i === -0.5 && "fill-yellow/50",
            )}
            strokeWidth={0}
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-medium text-muted">{toFaDigits(value.toFixed(1))}</span>}
      {typeof count === "number" && count > 0 && (
        <span className="text-[11px] text-muted/80">({toFaDigits(count)})</span>
      )}
    </div>
  );
}
