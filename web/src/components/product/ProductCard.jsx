import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye } from 'lucide-react';
import Rating from '../ui/Rating.jsx';
import Price from '../ui/Price.jsx';
import QuickView from './QuickView.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { toPersianDigits } from '../../lib/format.js';

export default function ProductCard({ product }) {
  const { has, toggle } = useWishlist();
  const { push } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [activeColor, setActiveColor] = useState(0);
  const [quickView, setQuickView] = useState(false);

  const image = product.images?.[activeImage] || product.images?.[0];
  const liked = has(product.id);

  const onWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    await toggle(product.id);
    push({
      title: liked ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد',
      variant: liked ? 'info' : 'success',
    });
  };

  const onColor = (event, index) => {
    event.preventDefault();
    event.stopPropagation();
    setActiveColor(index);
    if (product.images?.length > 1) setActiveImage(index % product.images.length);
  };

  return (
    <>
      <article className="group flex flex-col">
        <div className="relative overflow-hidden rounded-lg bg-cloud">
          <Link to={`/product/${product.slug}`} className="block" aria-label={product.name}>
            <div className="aspect-[4/5] w-full overflow-hidden">
              {image ? (
                <img
                  src={image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              ) : null}
            </div>
          </Link>

          <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
            {product.discount > 0 ? (
              <span className="rounded-[4px] bg-lime px-1.5 py-0.5 text-[10px] font-bold text-ink">
                {toPersianDigits(product.discount)}٪
              </span>
            ) : null}
            {product.isNew ? (
              <span className="rounded-[4px] bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white">جدید</span>
            ) : null}
            {!product.inStock ? (
              <span className="rounded-[4px] bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-muted">
                ناموجود
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onWishlist}
            aria-label={liked ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-pressed={liked}
            className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition-all duration-200 hover:bg-white"
          >
            <Heart
              className={`h-3.5 w-3.5 transition-transform duration-200 ${liked ? 'scale-110 fill-red-500 text-red-500' : ''}`}
              strokeWidth={1.7}
            />
          </button>

          <button
            type="button"
            onClick={() => setQuickView(true)}
            className="absolute inset-x-2.5 bottom-2.5 hidden translate-y-2 items-center justify-center gap-1.5 rounded-[5px] bg-white/95 py-2 text-[11px] font-semibold text-ink opacity-0 shadow-sm transition-all duration-200 hover:bg-white group-hover:translate-y-0 group-hover:opacity-100 md:flex"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.7} />
            مشاهده سریع
          </button>
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <span className="text-[10.5px] uppercase tracking-wide text-muted">{product.brand?.name}</span>
          <Link
            to={`/product/${product.slug}`}
            className="mt-0.5 line-clamp-1 text-[13px] font-semibold leading-6 text-ink transition-colors hover:text-lime-dark"
          >
            {product.name}
          </Link>
          <div className="mt-1">
            <Rating value={product.rating} count={product.reviewCount} />
          </div>
          <div className="mt-1.5">
            <Price price={product.price} comparePrice={product.comparePrice} />
          </div>
          {product.colors?.length ? (
            <div className="mt-2 flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color, index) => (
                <button
                  key={`${color.name}-${index}`}
                  type="button"
                  onClick={(event) => onColor(event, index)}
                  aria-label={color.name}
                  title={color.name}
                  className={`h-3.5 w-3.5 rounded-full border transition-all duration-150 ${
                    activeColor === index ? 'ring-1 ring-ink ring-offset-1' : 'border-line'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          ) : null}
        </div>
      </article>

      <QuickView product={product} open={quickView} onClose={() => setQuickView(false)} />
    </>
  );
}
