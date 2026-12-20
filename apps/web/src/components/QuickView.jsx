import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingCart, Heart, ImageOff } from 'lucide-react';
import Rating from './Rating';
import { formatNumber } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function QuickView({ product, onClose }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  if (!product) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={product.name}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={17} />
        </button>
        <div className="pdp" style={{ padding: 0, gap: 24 }}>
          <div>
            <div className="pdp-main" style={{ cursor: 'default' }}>
              {product.image ? <img src={product.image} alt={product.name} /> : <ImageOff size={30} />}
            </div>
          </div>
          <div>
            <div className="pdp-brand">{product.brand?.name}</div>
            <h3 className="pdp-title" style={{ fontSize: 19 }}>
              {product.name}
            </h3>
            <div className="pdp-meta">
              <span>کد محصول: {product.sku}</span>
              <Rating value={product.rating} count={product.reviewCount} />
            </div>
            <div className="pdp-price">
              <span className="now">{formatNumber(product.price)} تومان</span>
              {product.comparePrice > product.price && <span className="was">{formatNumber(product.comparePrice)}</span>}
            </div>
            <p className="pdp-desc">{product.shortDesc}</p>
            <div className={`stock-line ${product.inStock ? 'in' : 'out'}`}>
              {product.inStock ? `موجود در انبار (${formatNumber(product.stock)} عدد)` : 'ناموجود'}
            </div>
            <div className="buy-row">
              <button
                type="button"
                className="btn btn--primary"
                style={{ flex: 1 }}
                disabled={!product.inStock}
                onClick={() => add(product, 1)}
              >
                <ShoppingCart size={16} /> افزودن به سبد خرید
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => wishlist.toggle(product)} aria-label="علاقه‌مندی">
                <Heart size={16} fill={wishlist.has(product.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <Link
              to={`/product/${product.slug}`}
              className="link-more"
              onClick={onClose}
              style={{ marginTop: 12, display: 'inline-flex' }}
            >
              مشاهده صفحه کامل محصول
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
