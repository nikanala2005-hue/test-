import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, RotateCcw, ShieldCheck } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Price from '../ui/Price.jsx';
import Rating from '../ui/Rating.jsx';
import QtyInput from '../ui/QtyInput.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPrice } from '../../lib/format.js';

export default function QuickView({ product, open, onClose }) {
  const { add } = useCart();
  const { push } = useToast();
  const [size, setSize] = useState('');
  const [color, setColor] = useState(product.colors?.[0]?.name || '');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');

  const onAdd = () => {
    if (product.sizes?.length && !size) {
      setError('برای افزودن به سبد خرید، سایز را انتخاب کنید.');
      return;
    }
    add(product, { size, color, qty });
    push({ title: 'به سبد خرید اضافه شد', description: product.name });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <div className="grid gap-0 md:grid-cols-2">
        <div className="bg-cloud">
          <img
            src={product.images?.[0]}
            alt={product.name}
            className="h-full max-h-[420px] w-full object-cover"
          />
        </div>
        <div className="p-5 sm:p-6">
          <span className="text-[11px] uppercase tracking-wide text-muted">{product.brand?.name}</span>
          <h3 className="mt-1 text-[18px] font-extrabold text-ink">{product.name}</h3>
          <div className="mt-2">
            <Rating value={product.rating} count={product.reviewCount} />
          </div>
          <div className="mt-3">
            <Price price={product.price} comparePrice={product.comparePrice} size="lg" />
          </div>
          <p className="mt-3 line-clamp-3 text-[12.5px] leading-6 text-muted">{product.description}</p>

          {product.colors?.length ? (
            <div className="mt-4">
              <span className="label">رنگ: {color}</span>
              <div className="flex items-center gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    aria-label={c.name}
                    className={`h-6 w-6 rounded-full border transition-all ${
                      color === c.name ? 'ring-1 ring-ink ring-offset-2' : 'border-line'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {product.sizes?.length ? (
            <div className="mt-4">
              <span className="label">سایز</span>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    disabled={s.stock === 0}
                    onClick={() => {
                      setSize(s.size);
                      setError('');
                    }}
                    className={`h-9 min-w-10 rounded-[5px] border px-2 text-[12px] font-medium transition-colors ${
                      size === s.size
                        ? 'border-ink bg-ink text-white'
                        : s.stock === 0
                          ? 'cursor-not-allowed border-line text-line line-through'
                          : 'border-line text-ink hover:border-ink'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {error ? <p className="mt-2 text-[11.5px] font-medium text-red-500">{error}</p> : null}

          <div className="mt-5 flex items-center gap-2">
            <QtyInput value={qty} onChange={setQty} max={10} />
            <button type="button" onClick={onAdd} className="btn-primary flex-1">
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
              افزودن به سبد
            </button>
          </div>

          <Link
            to={`/product/${product.slug}`}
            onClick={onClose}
            className="mt-3 block text-center text-[12px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            مشاهده صفحه کامل محصول ({formatPrice(product.price)})
          </Link>

          <ul className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4 text-[10.5px] text-muted">
            <li className="flex flex-col items-center gap-1 text-center">
              <Truck className="h-4 w-4" strokeWidth={1.6} />
              ارسال سریع
            </li>
            <li className="flex flex-col items-center gap-1 text-center">
              <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
              ۳۰ روز بازگشت
            </li>
            <li className="flex flex-col items-center gap-1 text-center">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
              اصالت کالا
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}
