import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatPrice } from '../../lib/format.js';

const suggestions = ['ایر فورس', 'جردن', 'نیوبالانس', 'دویدن', 'صندل'];

export default function SearchOverlay({ open, onClose }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
    setTerm('');
    setResults([]);
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setResults([]);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      api(`/products?q=${encodeURIComponent(query)}&limit=5`)
        .then((data) => setResults(data.items || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [term]);

  const submit = (event) => {
    event.preventDefault();
    const query = term.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="absolute inset-x-0 top-full z-40 border-b border-line bg-white shadow-pop animate-fade-in">
      <div className="container-x py-5">
        <form onSubmit={submit} className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-[6px] border border-line px-3 focus-within:border-ink">
            <Search className="h-4 w-4 text-muted" strokeWidth={1.7} />
            <input
              ref={inputRef}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="جستجوی محصول، برند یا دسته‌بندی…"
              aria-label="جستجوی محصولات"
              className="w-full bg-transparent py-3 text-[13px] text-ink placeholder:text-muted/70 focus:outline-none"
            />
            {term ? (
              <button type="button" onClick={() => setTerm('')} aria-label="پاک کردن" className="text-muted hover:text-ink">
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <button type="submit" className="btn-primary px-5 py-3">
            جستجو
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جستجو"
            className="btn-ghost h-10 w-10 p-0"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {term.trim().length < 2 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-muted">جستجوهای پرطرفدار:</span>
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTerm(item)}
                className="rounded-full border border-line px-3 py-1 text-[11px] text-ink transition-colors hover:border-ink"
              >
                {item}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            {loading ? (
              <p className="text-[12px] text-muted">در حال جستجو…</p>
            ) : results.length ? (
              <ul className="divide-y divide-line">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 py-2.5 transition-colors hover:bg-offwhite"
                    >
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="h-12 w-12 rounded-[5px] bg-cloud object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-[12.5px] font-semibold text-ink">{product.name}</p>
                        <p className="text-[11px] text-muted">{product.brand?.name}</p>
                      </div>
                      <span className="text-[12px] font-bold text-ink">{formatPrice(product.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-muted">نتیجه‌ای برای «{term}» پیدا نشد.</p>
            )}
            <button
              type="button"
              onClick={submit}
              className="mt-3 text-[12px] font-medium text-ink underline underline-offset-4"
            >
              مشاهده همه نتایج
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
