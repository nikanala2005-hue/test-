import { faDecimal, toFa } from '@/lib/format';
import { StarIcon } from './Icons';

export default function Rating({ value = 0, reviews, size = 'sm' }) {
  const rounded = Math.round(Number(value));
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <span className="inline-flex items-center gap-1 text-amber-400" aria-label={`امتیاز ${value} از ۵`}>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} filled={star <= rounded} className={iconSize} />
        ))}
      </span>
      <span className="text-[11px] font-bold text-muted">
        {faDecimal(value)}
        {reviews ? <span className="font-medium"> ({toFa(reviews)})</span> : null}
      </span>
    </span>
  );
}
