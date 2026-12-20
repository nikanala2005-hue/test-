import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Eye, ImageOff } from 'lucide-react';
import Rating from './Rating';
import { formatNumber } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onQuickView }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  const active = wishlist.has(product.id);
  const discount = product.discountPercent;

  return (
    <article className="p-card">
      <div className="p-media">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          {product.image ? (
            <img src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <div className="empty">
              <ImageOff size={26} />
            </div>
          )}
        </Link>
        {discount > 0 && <span className="p-badge">{formatNumber(discount)}٪</span>}
        {!discount && product.badges?.[0] && <span className="p-badge p-badge--muted">{product.badges[0]}</span>}
        <button
          type="button"
          className={`p-wish ${active ? 'is-active' : ''}`}
          onClick={() => wishlist.toggle(product)}
          aria-label="افزودن به علاقه‌مندی‌ها"
        >
          <Heart size={15} fill={active ? 'currentColor' : 'none'} />
        </button>
        <button type="button" className="p-quick" onClick={() => (onQuickView ? onQuickView(product) : navigate(`/product/${product.slug}`))}>
          <Eye size={14} /> مشاهده سریع
        </button>
      </div>
      <div className="p-body">
        <Link to={`/product/${product.slug}`} className="p-name">
          {product.name}
        </Link>
        <div className="p-meta">
          <span>{product.brand?.name}</span>
          <span className="dot" />
          <span>کد: {product.sku}</span>
        </div>
        <div className="p-price">
          <span className="now">{formatNumber(product.price)} تومان</span>
          {product.comparePrice > product.price && <span className="was">{formatNumber(product.comparePrice)}</span>}
        </div>
        <Rating value={product.rating} count={product.reviewCount} />
        <div className="p-actions">
          <button type="button" className="p-add" onClick={() => add(product, 1)} disabled={!product.inStock}>
            <ShoppingCart size={13} />
            {product.inStock ? 'افزودن به سبد' : 'ناموجود'}
          </button>
        </div>
      </div>
    </article>
  );
}
