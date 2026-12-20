import { formatPrice } from '../lib/format';

export default function Price({ product, size = 'normal' }) {
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  return (
    <div className={`p-price ${size === 'large' ? 'p-price--large' : ''}`}>
      <span className="now">{formatPrice(product.price)}</span>
      {hasDiscount && <span className="was">{formatPrice(product.comparePrice)}</span>}
    </div>
  );
}
