import { formatPrice } from '../../lib/format.js';

export default function Price({ price, comparePrice, size = 'md', className = '' }) {
  const sizes = {
    sm: { now: 'text-[12.5px]', old: 'text-[10.5px]' },
    md: { now: 'text-[13.5px]', old: 'text-[11px]' },
    lg: { now: 'text-[22px]', old: 'text-[13px]' },
  };
  const scale = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className={`font-extrabold text-ink ${scale.now}`}>{formatPrice(price)}</span>
      {comparePrice && comparePrice > price ? (
        <span className={`text-muted line-through ${scale.old}`}>{formatPrice(comparePrice)}</span>
      ) : null}
    </div>
  );
}
