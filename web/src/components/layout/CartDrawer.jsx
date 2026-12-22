import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import QtyInput from '../ui/QtyInput.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../lib/format.js';

const FREE_SHIPPING_FROM = 2000000;

export default function CartDrawer() {
  const { items, open, setOpen, subtotal, count, updateQty, remove } = useCart();
  const remaining = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_FROM) * 100));

  return (
    <div className={`fixed inset-0 z-[105] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="بستن سبد خرید"
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-ink/50 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label="سبد خرید"
        className={`absolute inset-y-0 left-0 flex w-[min(400px,92vw)] flex-col bg-white transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-4">
          <h2 className="flex items-center gap-2 text-[14px] font-bold text-ink">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
            سبد خرید
            <span className="text-[11px] font-normal text-muted">({new Intl.NumberFormat('fa-IR').format(count)} کالا)</span>
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] text-ink hover:bg-cloud"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length ? (
          <>
            <div className="border-b border-line bg-offwhite px-4 py-3">
              {remaining > 0 ? (
                <p className="text-[11px] text-ink">
                  <span className="font-bold">{formatPrice(remaining)}</span> تا ارسال رایگان
                </p>
              ) : (
                <p className="text-[11px] font-bold text-lime-dark">ارسال این سفارش رایگان است</p>
              )}
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4">
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-3 py-3.5">
                    <Link to={`/product/${item.slug}`} onClick={() => setOpen(false)} className="shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-16 rounded-[6px] bg-cloud object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[12px] font-semibold leading-5 text-ink">{item.name}</p>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            {item.color ? `رنگ: ${item.color}` : null}
                            {item.color && item.size ? ' · ' : null}
                            {item.size ? `سایز: ${item.size}` : null}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(item.key)}
                          aria-label={`حذف ${item.name}`}
                          className="rounded p-1 text-muted transition-colors hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QtyInput
                          size="sm"
                          value={item.qty}
                          max={item.maxStock || 10}
                          onChange={(value) => updateQty(item.key, value)}
                        />
                        <span className="text-[12px] font-bold text-ink">{formatPrice(item.price * item.qty)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-line p-4">
              <div className="mb-3 flex items-center justify-between text-[13px]">
                <span className="text-muted">جمع سبد خرید</span>
                <span className="font-extrabold text-ink">{formatPrice(subtotal)}</span>
              </div>
              <Link to="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">
                تکمیل خرید
              </Link>
              <Link to="/cart" onClick={() => setOpen(false)} className="btn-outline mt-2 w-full">
                مشاهده سبد خرید
              </Link>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-offwhite text-muted">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <p className="text-[13px] font-bold text-ink">سبد خرید شما خالی است</p>
            <p className="mt-1 text-[11.5px] leading-6 text-muted">
              محصولات مورد علاقه‌تان را انتخاب کنید و اینجا ببینید.
            </p>
            <Link to="/products" onClick={() => setOpen(false)} className="btn-primary mt-5">
              شروع خرید
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
