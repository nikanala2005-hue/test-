import { Star } from 'lucide-react';
import { formatNumber } from '../../lib/format.js';

export default function Rating({ value = 0, count, size = 'sm', showValue = true }) {
  const starSize = size === 'lg' ? 'h-4 w-4' : 'h-3 w-3';
  const rounded = Math.round(Number(value) || 0);

  return (
    <div className="flex items-center gap-1.5" aria-label={`امتیاز ${value} از ۵`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${star <= rounded ? 'fill-lime text-lime' : 'fill-line text-line'}`}
            strokeWidth={1.5}
          />
        ))}
      </div>
      {showValue ? <span className="text-[11px] text-muted">{Number(value).toFixed(1)}</span> : null}
      {typeof count === 'number' ? (
        <span className="text-[11px] text-muted">({formatNumber(count)})</span>
      ) : null}
    </div>
  );
}
