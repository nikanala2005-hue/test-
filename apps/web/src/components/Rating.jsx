import { Star } from 'lucide-react';
import { toFa } from '../lib/format';

export default function Rating({ value = 0, count, size = 12, showCount = true }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className="p-rate">
      <span className="stars" aria-label={`امتیاز ${value} از ۵`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size} className={i <= rounded ? '' : 'off'} strokeWidth={1.6} />
        ))}
      </span>
      {showCount && <span>({toFa(count ?? 0)})</span>}
    </span>
  );
}
