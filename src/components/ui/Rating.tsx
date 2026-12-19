import { Star } from 'lucide-react';
import { formatNumber } from '@/lib/format';

export function Rating({
  value,
  count,
  size = 12,
  showValue = false,
  className = '',
}: {
  value: number;
  count?: number;
  size?: number;
  showValue?: boolean;
  className?: string;
}) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className={`flex items-center gap-1.5 ${className}`} aria-label={`امتیاز ${value} از ۵`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            strokeWidth={1.5}
            className={i <= rounded ? 'fill-ink-700 text-ink-700' : 'fill-transparent text-cream-300'}
          />
        ))}
      </div>
      {showValue ? <span className="text-[11px] text-muted">{formatNumber(value)}</span> : null}
      {typeof count === 'number' ? (
        <span className="text-[11px] text-muted">({formatNumber(count)} نظر)</span>
      ) : null}
    </div>
  );
}
