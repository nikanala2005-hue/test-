import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  BadgeCheck,
  ChevronLeft,
  Star,
  Loader2,
  Car,
  PackageSearch,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatNumber, formatPrice, formatDate, toFa, ORDER_STATUS } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { recordView } from '../lib/recent';
import Rating from '../components/Rating';
import QuantityInput from '../components/QuantityInput';
import ProductCard from '../components/ProductCard';
import QuickView from '../components/QuickView';
import Seo from '../components/Seo';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [tab, setTab] = useState('description');
  const [quick, setQuick] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    api
      .get(`/products/${slug}`)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setActiveImage(0);
        setQty(1);
        recordView(data);
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/product/${slug}`)}`);
      return;
    }
    setSubmitting(true);
    try {
      const data = await api.post(`/products/${product.id}/reviews`, reviewForm);
      toast.success(data.message || 'نظر شما ثبت شد.');
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <Loader2 className="spin" size={26} style={{ color: '#D71920' }} />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="container" style={{ padding: '70px 0' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <PackageSearch size={34} style={{ color: '#d5d5d5', marginBottom: 10 }} />
          <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>محصول یافت نشد</h2>
          <p className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>
            این محصول حذف شده یا آدرس آن تغییر کرده است.
          </p>
          <Link to="/shop" className="btn btn--primary btn--sm">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image].filter(Boolean);
  const vehiclesByMake = product.vehicles.reduce((acc, v) => {
    acc[v.make] = acc[v.make] || [];
    acc[v.make].push(v);
    return acc;
  }, {});

  return (
    <>
      <Seo
        title={product.name}
        description={product.shortDesc || product.description?.slice(0, 150)}
        image={product.image}
        type="product"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          image: product.image,
          description: product.shortDesc,
          sku: product.sku,
          brand: { '@type': 'Brand', name: product.brand?.name },
          aggregateRating: product.reviewCount
            ? { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount }
            : undefined,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'IRR',
            price: product.price,
            availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <div className="page-head">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">خانه</Link>
            <span>/</span>
            <Link to="/shop">فروشگاه</Link>
            {product.category && (
              <>
                <span>/</span>
                <Link to={`/shop?category=${product.category.slug}`}>{product.category.name}</Link>
              </>
            )}
            <span>/</span>
            <span>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="pdp">
          <div>
            <div
              className={`pdp-main ${zoomed ? 'is-zoomed' : ''}`}
              onClick={() => setZoomed((z) => !z)}
              role="button"
              tabIndex={0}
              aria-label="بزرگ‌نمایی تصویر"
            >
              <img src={gallery[activeImage] || product.image} alt={product.name} />
            </div>
            {gallery.length > 1 && (
              <div className="pdp-thumbs">
                {gallery.map((img, index) => (
                  <button
                    type="button"
                    key={img + index}
                    className={`pdp-thumb ${index === activeImage ? 'is-active' : ''}`}
                    onClick={() => setActiveImage(index)}
                    aria-label={`تصویر ${index + 1}`}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
            <div className="assurance-list">
              <span>
                <ShieldCheck size={14} /> ضمانت اصالت کالا
              </span>
              <span>
                <Truck size={14} /> ارسال سریع به سراسر کشور
              </span>
              <span>
                <RotateCcw size={14} /> بازگشت کالا تا ۳۰ روز
              </span>
              <span>
                <BadgeCheck size={14} /> پرداخت امن
              </span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div className="pdp-brand">{product.brand?.name}</div>
              <Rating value={product.rating} count={product.reviewCount} size={13} />
            </div>
            <h1 className="pdp-title">{product.name}</h1>
            <div className="pdp-meta">
              <span>کد محصول: {product.sku}</span>
              {product.category && (
                <>
                  <span className="dot" />
                  <Link to={`/shop?category=${product.category.slug}`}>{product.category.name}</Link>
                </>
              )}
              <span className="dot" />
              <span>فروش: {formatNumber(product.soldCount)} عدد</span>
            </div>

            <div className="pdp-price">
              <span className="now">{formatPrice(product.price)}</span>
              {product.comparePrice > product.price && (
                <>
                  <span className="was">{formatPrice(product.comparePrice)}</span>
                  <span className="discount-pill">{formatNumber(product.discountPercent)}٪ تخفیف</span>
                </>
              )}
            </div>

            <div className={`stock-line ${product.inStock ? 'in' : 'out'}`}>
              <BadgeCheck size={14} />
              {product.inStock ? `موجود در انبار (${formatNumber(product.stock)} عدد)` : 'این محصول فعلاً ناموجود است'}
            </div>

            <p className="pdp-desc">{product.shortDesc}</p>

            <div className="buy-row">
              <QuantityInput value={qty} onChange={setQty} max={Math.min(product.stock || 20, 20)} />
              <button
                type="button"
                className="btn btn--primary"
                style={{ flex: 1 }}
                disabled={!product.inStock}
                onClick={() => add(product, qty)}
              >
                <ShoppingCart size={16} /> افزودن به سبد خرید
              </button>
              <button
                type="button"
                className={`btn btn--ghost ${wishlist.has(product.id) ? 'is-active' : ''}`}
                onClick={() => wishlist.toggle(product)}
                aria-label="افزودن به علاقه‌مندی‌ها"
                style={wishlist.has(product.id) ? { color: '#D71920', borderColor: '#D71920' } : {}}
              >
                <Heart size={16} fill={wishlist.has(product.id) ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="assurance-list" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <span>
                <Car size={14} /> {toFa(product.vehicles.length)} خودرو سازگار
              </span>
              <span>
                <ShieldCheck size={14} /> {product.specs.find((s) => s.label === 'گارانتی')?.value || 'ضمانت اصالت کالا'}
              </span>
            </div>
          </div>
        </div>

        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="tabs">
            <button type="button" className={`tab ${tab === 'description' ? 'is-active' : ''}`} onClick={() => setTab('description')}>
              توضیحات
            </button>
            <button type="button" className={`tab ${tab === 'specs' ? 'is-active' : ''}`} onClick={() => setTab('specs')}>
              مشخصات فنی
            </button>
            <button type="button" className={`tab ${tab === 'compat' ? 'is-active' : ''}`} onClick={() => setTab('compat')}>
              خودروهای سازگار
            </button>
            <button type="button" className={`tab ${tab === 'reviews' ? 'is-active' : ''}`} onClick={() => setTab('reviews')}>
              نظرات ({toFa(product.reviewCount)})
            </button>
          </div>

          {tab === 'description' && (
            <div style={{ fontSize: 13, lineHeight: 2.1, color: '#4b4b4b' }}>
              <p>{product.description}</p>
            </div>
          )}

          {tab === 'specs' && (
            <table className="spec-table">
              <tbody>
                {product.specs.map((spec) => (
                  <tr key={spec.label}>
                    <td>{spec.label}</td>
                    <td>{spec.value}</td>
                  </tr>
                ))}
                <tr>
                  <td>برند</td>
                  <td>{product.brand?.name}</td>
                </tr>
                <tr>
                  <td>کد محصول</td>
                  <td>{product.sku}</td>
                </tr>
              </tbody>
            </table>
          )}

          {tab === 'compat' && (
            <div>
              {product.vehicles.length === 0 ? (
                <p className="muted" style={{ fontSize: 12.5 }}>
                  اطلاعات سازگاری برای این محصول ثبت نشده است. برای اطمینان با پشتیبانی تماس بگیرید.
                </p>
              ) : (
                Object.entries(vehiclesByMake).map(([make, list]) => (
                  <div key={make} style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 7 }}>{make}</div>
                    <div className="compat-list">
                      {list.map((v) => (
                        <span className="compat-pill" key={v.id}>
                          <strong>{v.model}</strong> — {toFa(v.yearFrom)} تا {toFa(v.yearTo)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div>
              <div className="rating-summary">
                <div className="rating-big">{toFa(product.rating.toFixed(1))}</div>
                <div>
                  <Rating value={product.rating} count={product.reviewCount} size={14} />
                  <div style={{ fontSize: 11.5, color: '#888', marginTop: 4 }}>
                    میانگین امتیاز از {toFa(product.reviewCount)} نظر تأیید شده
                  </div>
                </div>
              </div>

              {product.reviews.map((review) => (
                <div className="review-item" key={review.id}>
                  <div className="review-item-head">
                    <span className="avatar">{review.author_name?.charAt(0)}</span>
                    <strong>{review.author_name}</strong>
                    <span className="stars">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={11} fill={i <= review.rating ? 'currentColor' : 'none'} className={i <= review.rating ? '' : 'off'} />
                      ))}
                    </span>
                    <time>{formatDate(review.created_at)}</time>
                  </div>
                  {review.title && <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 3 }}>{review.title}</div>}
                  <p style={{ fontSize: 12.5, color: '#4b4b4b', lineHeight: 2 }}>{review.comment}</p>
                </div>
              ))}
              {product.reviews.length === 0 && (
                <p className="muted" style={{ fontSize: 12.5, padding: '10px 0' }}>
                  هنوز نظری برای این محصول ثبت نشده است. اولین نظر را شما بنویسید.
                </p>
              )}

              <form onSubmit={submitReview} style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #f2f2f2' }}>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>ثبت نظر شما</div>
                {!user && (
                  <div className="alert alert--info" style={{ marginBottom: 10 }}>
                    برای ثبت نظر ابتدا{' '}
                    <Link to={`/login?next=${encodeURIComponent(`/product/${slug}`)}`} style={{ fontWeight: 700 }}>
                      وارد حساب خود شوید
                    </Link>
                    .
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: '#666' }}>امتیاز شما:</span>
                  <span className="star-input">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        type="button"
                        key={i}
                        className={i <= reviewForm.rating ? 'on' : ''}
                        onClick={() => setReviewForm((f) => ({ ...f, rating: i }))}
                        aria-label={`${i} ستاره`}
                      >
                        <Star size={18} fill={i <= reviewForm.rating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </span>
                </div>
                <div className="form-grid">
                  <div className="field full">
                    <input
                      className="input"
                      placeholder="عنوان نظر (اختیاری)"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                    />
                  </div>
                  <div className="field full">
                    <textarea
                      className="textarea"
                      placeholder="تجربه خود از این محصول را بنویسید…"
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn--primary btn--sm" disabled={submitting} style={{ marginTop: 10 }}>
                  {submitting ? 'در حال ارسال…' : 'ارسال نظر'}
                </button>
              </form>
            </div>
          )}
        </div>

        {product.related?.length > 0 && (
          <section style={{ paddingBottom: 40 }}>
            <div className="section-head">
              <h2 className="section-title">محصولات مشابه</h2>
              <Link to={`/shop?category=${product.category?.slug || ''}`} className="link-more">
                مشاهده همه <ChevronLeft size={13} />
              </Link>
            </div>
            <div className="product-grid product-grid--4">
              {product.related.map((item) => (
                <ProductCard key={item.id} product={item} onQuickView={setQuick} />
              ))}
            </div>
          </section>
        )}
      </div>

      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
    </>
  );
}
