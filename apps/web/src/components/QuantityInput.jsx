import { Minus, Plus } from 'lucide-react';
import { toFa } from '../lib/format';

export default function QuantityInput({ value, onChange, max = 20, min = 1 }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(Math.min(value + 1, max))} disabled={value >= max} aria-label="افزایش تعداد">
        <Plus size={15} />
      </button>
      <span>{toFa(value)}</span>
      <button type="button" onClick={() => onChange(Math.max(value - 1, min))} disabled={value <= min} aria-label="کاهش تعداد">
        <Minus size={15} />
      </button>
    </div>
  );
}
