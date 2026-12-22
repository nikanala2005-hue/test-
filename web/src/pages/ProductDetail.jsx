import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  Heart,
  MessageSquare,
  PackageSearch,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { api } from '../lib/api.js';
import {
  formatNumber,
  formatDate,
  toPersianDigits,
} from '../lib/format.js';
import Rating from '../components/ui/Rating.jsx';
import Price from '../components/ui/Price.jsx';
import QtyInput from '../components/ui/QtyInput.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import ProductGrid from '../components/product/ProductGrid.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useReveal.js';

const RECENT_KEY = 'stride_recent_v1';
const MAX_RECENT = 8;
const TAB_ORDER = ['description', 'specs', 'reviews'];
const TAB_LABELS = {
  description: 'توضیحات',
  specs: 'مشخصات',
  reviews: 'نظرات',
};

const readRecent = () => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveRecent = (list) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
};

const buildSnapshot = (product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  price: product.price,
  images: product.images,
  rating: product.rating,
  reviewCount: product.reviewCount,
  brand: product.brand,
  colors: product.colors,
  sizes: product.sizes,
  inStock: product.inStock,
  comparePrice: product.comparePrice,
  discount: product.discount,
});

export default function ProductDetail() {
  const { slug } = useParams();

  const { add } = useCart();
  const { has: wishlistHas, toggle: wishlistToggle } = useWishlist();
  const { push } = useToast();
  const { user } = useAuth();

  const [status, setStatus] = useState('loading'); // loading | ready | notfound | error
  const [product, setProduct] = useState(null);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState('');

  const [tab, setTab] = useState('description');
  const reviewsRef = useRef(null);
  const tabRefs = useRef({});

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewBody, setReviewBody] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [recent, setRecent] = useState(readRecent);

  useDocumentTitle(product?.name);

  const load = useCallback(async () => {
    setStatus('loading');
    setProduct(null);
    try {
      const data = await api(`/products/${slug}`);
      setProduct(data);
      setStatus('ready');
    } catch (error) {
      setStatus(error?.status === 404 ? 'notfound' : 'error');
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  // Reset local selections whenever a new product loads.
  useEffect(() => {
    setActiveImage(0);
    setColor(product?.colors?.[0]?.name || '');
    setSize('');
    setQty(1);
    setSizeError('');
    setTab('description');
    setReviewRating(0);
    setReviewHover(0);
    setReviewBody('');
    setReviewError('');
  }, [product?.id]);

  // Record a snapshot of the product in localStorage (newest first, max 8).
  useEffect(() => {
    if (!product) return undefined;
    const snapshot = buildSnapshot(product);
    const next = [snapshot, ...readRecent().filter((item) => item.id !== product.id)].slice(
      0,
      MAX_RECENT
    );
    saveRecent(next);
    setRecent(next);
    return undefined;
  }, [product]);

  const liked = product ? wishlistHas(product.id) : false;

  const onWishlist = async () => {
    if (!product) return;
    await wishlistToggle(product.id);
    push({
      title: liked ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد',
      variant: liked ? 'info' : 'success',
    });
  };

  const selectedSizeStock = product?.sizes?.find((item) => item.size === size)?.stock;
  const qtyMax =
    typeof selectedSizeStock === 'number' && selectedSizeStock > 0
      ? Math.min(selectedSizeStock, 10)
      : 10;

  const onAdd = () => {
    if (!product) return;
    if (product.sizes?.length && !size) {
      setSizeError('برای افزودن به سبد خرید، سایز را انتخاب کنید.');
      return;
    }
    add(product, { size, color, qty });
    push({ title: 'به سبد خرید اضافه شد', description: product.name });
  };

  const goToReviews = () => {
    setTab('reviews');
    window.setTimeout(() => {
      reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const onTabKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const index = TAB_ORDER.indexOf(tab);
    // In RTL, ArrowLeft moves forward and ArrowRight moves backward.
    const direction = event.key === 'ArrowLeft' ? 1 : -1;
    const nextTab = TAB_ORDER[(index + direction + TAB_ORDER.length) % TAB_ORDER.length];
    setTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!product) return;
    if (!reviewRating) {
      setReviewError('لطفاً امتیاز خود را انتخاب کنید.');
      return;
    }
    if (!reviewBody.trim()) {
      setReviewError('متن نظر را وارد کنید.');
      return;
    }
    setReviewSubmitting(true);
    setReviewError('');
    try {
      await api('/account/reviews', {
        method: 'POST',
        body: { productId: product.id, rating: reviewRating, body: reviewBody.trim() },
      });
      setReviewRating(0);
      setReviewHover(0);
      setReviewBody('');
      await load();
      push({ title: 'نظر شما ثبت شد', description: 'با تشکر از بازخورد شما.' });
    } catch (error) {
      setReviewError(error?.message || 'خطا در ثبت نظر. دوباره تلاش کنید.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const reviews = product?.reviews || [];
  const related = product?.related || [];
  const recentItems = recent.filter((item) => item.id !== product?.id);
  const images = product?.images || [];

  if (status === 'loading') {
    return (
      <div className="container-x py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <Skeleton className="aspect-[4/5] w-full rounded-lg" />
            <div className="mt-3 flex gap-2">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-16 w-16 rounded-md" />
              ))}
            </div>
          </div>
          <div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-3/4" />
            <Skeleton className="mt-4 h-4 w-40" />
            <Skeleton className="mt-5 h-7 w-48" />
            <Skeleton className="mt-6 h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-2/3" />
            <Skeleton className="mt-8 h-10 w-full" />
            <Skeleton className="mt-3 h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (status === 'notfound') {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={PackageSearch}
          title="محصول یافت نشد"
          description="محصولی که به دنبال آن هستید موجود نیست یا حذف شده است."
          action={
            <Link to="/products" className="btn-primary">
              مشاهده محصولات
            </Link>
          }
        />
      </div>
    );
  }

  if (status === 'error' || !product) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={AlertCircle}
          title="خطا در دریافت محصول"
          description="در بارگذاری این محصول مشکلی پیش آمد. دوباره تلاش کنید."
          action={
            <button type="button" onClick={load} className="btn-outline">
              تلاش مجدد
            </button>
          }
        />
      </div>
    );
  }

  const reviewsTabLabel = `نظرات (${formatNumber(product.reviewCount || reviews.length)})`;

  return (
    <div className="container-x py-6 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted">
          <li>
            <Link to="/" className="transition-colors hover:text-ink">
              خانه
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronLeft className="h-3 w-3" />
          </li>
          <li>
            <Link
              to={`/products?category=${product.category?.slug || ''}`}
              className="transition-colors hover:text-ink"
            >
              {product.category?.title}
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronLeft className="h-3 w-3" />
          </li>
          <li aria-current="page" className="font-medium text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <section aria-label="تصاویر محصول">
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="بزرگ‌نمایی تصویر محصول"
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg bg-cloud"
          >
            <div className="aspect-[4/5] w-full overflow-hidden">
              {images[activeImage] ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              ) : null}
            </div>
            <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-[5px] bg-white/90 px-2 py-1 text-[10.5px] font-medium text-ink opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
              <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.7} />
              بزرگ‌نمایی
            </span>
          </button>

          {images.length > 1 ? (
            <div className="mt-3 flex gap-2" role="group" aria-label="تصاویر کوچک محصول">
              {images.slice(0, 4).map((image, index) => (
                <button
                  key={image || index}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`نمایش تصویر ${toPersianDigits(index + 1)}`}
                  aria-pressed={activeImage === index}
                  className={`aspect-square w-16 shrink-0 overflow-hidden rounded-md border bg-cloud transition-all sm:w-20 ${
                    activeImage === index ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-muted'
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </section>

        {/* Info */}
        <section aria-label="اطلاعات محصول">
          <Link
            to={`/products?brand=${product.brand?.slug || ''}`}
            className="text-[11px] font-medium uppercase tracking-wide text-muted transition-colors hover:text-ink"
          >
            {product.brand?.name}
          </Link>

          <h1 className="mt-1 text-[24px] font-extrabold leading-9 text-ink">{product.name}</h1>

          <div className="mt-2 flex items-center gap-2">
            <Rating value={product.rating} />
            <button
              type="button"
              onClick={goToReviews}
              className="text-[11.5px] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {formatNumber(product.reviewCount || reviews.length)} نظر
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Price
              price={product.price}
              comparePrice={product.comparePrice}
              size="lg"
            />
            {product.discount > 0 ? (
              <span className="rounded-[4px] bg-lime px-2 py-0.5 text-[11px] font-bold text-ink">
                ٪{toPersianDigits(product.discount)} تخفیف
              </span>
            ) : null}
          </div>

          {product.description ? (
            <p className="mt-4 line-clamp-3 text-[12.5px] leading-6 text-muted">
              {product.description}
            </p>
          ) : null}

          {product.material ? (
            <p className="mt-2 text-[12px] text-muted">
              <span className="font-medium text-ink">جنس: </span>
              {product.material}
            </p>
          ) : null}

          {product.colors?.length ? (
            <div className="mt-5">
              <span className="label">رنگ: {color}</span>
              <div className="mt-2 flex items-center gap-2">
                {product.colors.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setColor(item.name)}
                    aria-label={item.name}
                    aria-pressed={color === item.name}
                    title={item.name}
                    className={`h-7 w-7 rounded-full border transition-all ${
                      color === item.name ? 'ring-1 ring-ink ring-offset-2' : 'border-line hover:ring-1 hover:ring-line hover:ring-offset-1'
                    }`}
                    style={{ backgroundColor: item.hex }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {product.sizes?.length ? (
            <div className="mt-5">
              <span className="label">سایز{size ? `: ${size}` : ''}</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.sizes.map((item) => (
                  <button
                    key={item.size}
                    type="button"
                    disabled={item.stock === 0}
                    onClick={() => {
                      setSize(item.size);
                      setSizeError('');
                      setQty(1);
                    }}
                    aria-pressed={size === item.size}
                    aria-label={`سایز ${item.size}${item.stock === 0 ? ' — ناموجود' : ''}`}
                    className={`h-10 min-w-11 rounded-[5px] border px-2.5 text-[12.5px] font-medium transition-colors ${
                      size === item.size
                        ? 'border-ink bg-ink text-white'
                        : item.stock === 0
                          ? 'cursor-not-allowed border-line text-line line-through'
                          : 'border-line text-ink hover:border-ink'
                    }`}
                  >
                    {item.size}
                  </button>
                ))}
              </div>
              {sizeError ? (
                <p role="alert" className="mt-2 text-[11.5px] font-medium text-red-500">
                  {sizeError}
                </p>
              ) : null}
            </div>
          ) : null}

          <p
            className={`mt-4 text-[12px] font-medium ${
              product.inStock ? 'text-lime-dark' : 'text-red-500'
            }`}
          >
            {product.inStock ? 'موجود در انبار' : 'ناموجود'}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <QtyInput value={qty} onChange={setQty} max={qtyMax} min={1} />
            <button
              type="button"
              onClick={onAdd}
              disabled={!product.inStock}
              className="btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} />
              افزودن به سبد خرید
            </button>
            <button
              type="button"
              onClick={onWishlist}
              aria-label={liked ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              aria-pressed={liked}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-line bg-white text-ink transition-colors hover:border-ink"
            >
              <Heart
                className={`h-4 w-4 transition-transform duration-200 ${
                  liked ? 'scale-110 fill-red-500 text-red-500' : ''
                }`}
                strokeWidth={1.7}
              />
            </button>
          </div>

          <ul className="mt-5 space-y-2 border-t border-line pt-4 text-[11.5px] text-muted">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.6} />
              <span>ارسال ۱ تا ۳ روز کاری — رایگان برای سفارشهای بالای ۲ میلیون تومان</span>
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.6} />
              <span>بازگشت آسان تا ۳۰ روز</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Tabs */}
      <section ref={reviewsRef} aria-label="جزئیات محصول" className="mt-10 scroll-mt-6 lg:mt-14">
        <div
          role="tablist"
          aria-label="اطلاعات محصول"
          className="flex gap-1 overflow-x-auto border-b border-line"
        >
          {TAB_ORDER.map((key) => {
            const selected = tab === key;
            return (
              <button
                key={key}
                ref={(node) => {
                  tabRefs.current[key] = node;
                }}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={selected}
                aria-controls={`panel-${key}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={onTabKeyDown}
                onClick={() => setTab(key)}
                className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                  selected
                    ? 'border-ink text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {key === 'reviews' ? reviewsTabLabel : TAB_LABELS[key]}
              </button>
            );
          })}
        </div>

        <div className="pt-5">
          {tab === 'description' ? (
            <div role="tabpanel" id="panel-description" aria-labelledby="tab-description">
              {product.description ? (
                <p className="max-w-2xl whitespace-pre-line text-[13px] leading-7 text-muted">
                  {product.description}
                </p>
              ) : (
                <p className="text-[13px] text-muted">توضیحی برای این محصول ثبت نشده است.</p>
              )}
            </div>
          ) : null}

          {tab === 'specs' ? (
            <div
              role="tabpanel"
              id="panel-specs"
              aria-labelledby="tab-specs"
              className="max-w-2xl divide-y divide-line rounded-lg border border-line bg-offwhite"
            >
              <dl className="text-[12.5px]">
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">برند</dt>
                  <dd className="text-left font-medium text-ink">{product.brand?.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">دسته‌بندی</dt>
                  <dd className="text-left font-medium text-ink">{product.category?.title}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">جنس</dt>
                  <dd className="text-left font-medium text-ink">{product.material || '—'}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">سایزها</dt>
                  <dd className="text-left font-medium text-ink">
                    {product.sizes?.length
                      ? product.sizes
                          .map((item) =>
                            item.stock === 0 ? `${item.size} (ناموجود)` : item.size
                          )
                          .join('، ')
                      : '—'}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted">رنگ‌ها</dt>
                  <dd className="text-left font-medium text-ink">
                    {product.colors?.length ? product.colors.map((item) => item.name).join('، ') : '—'}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          {tab === 'reviews' ? (
            <div role="tabpanel" id="panel-reviews" aria-labelledby="tab-reviews">
              {reviews.length ? (
                <ul className="max-w-2xl divide-y divide-line">
                  {reviews.map((review) => (
                    <li key={review.id} className="py-4 first:pt-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-semibold text-ink">{review.author}</span>
                          <Rating value={review.rating} showValue={false} />
                        </div>
                        <span className="text-[11px] text-muted">{formatDate(review.createdAt)}</span>
                      </div>
                      {review.body ? (
                        <p className="mt-2 text-[12.5px] leading-6 text-muted">{review.body}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="max-w-2xl">
                  <EmptyState
                    icon={MessageSquare}
                    title="هنوز نظری ثبت نشده است"
                    description="اولین نفری باشید که نظر خود را درباره این محصول ثبت می‌کند."
                  />
                </div>
              )}

              <div className="mt-6 max-w-2xl rounded-lg border border-line bg-offwhite p-4 sm:p-5">
                {user ? (
                  <form onSubmit={submitReview} noValidate>
                    <h3 className="text-[14px] font-bold text-ink">ثبت نظر شما</h3>
                    <div className="mt-3 flex items-center gap-1" role="group" aria-label="انتخاب امتیاز">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setReviewRating(value)}
                          onMouseEnter={() => setReviewHover(value)}
                          onMouseLeave={() => setReviewHover(0)}
                          aria-label={`امتیاز ${toPersianDigits(value)} از ۵`}
                          aria-pressed={reviewRating === value}
                          className="rounded p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              (reviewHover || reviewRating) >= value
                                ? 'fill-lime text-lime'
                                : 'fill-line text-line'
                            }`}
                            strokeWidth={1.5}
                          />
                        </button>
                      ))}
                    </div>
                    <div className="mt-3">
                      <label htmlFor="review-body" className="label">
                        متن نظر
                      </label>
                      <textarea
                        id="review-body"
                        value={reviewBody}
                        onChange={(event) => setReviewBody(event.target.value)}
                        rows={4}
                        placeholder="تجربه خود از این محصول را بنویسید..."
                        className="field mt-1.5 resize-y"
                      />
                    </div>
                    {reviewError ? (
                      <p role="alert" className="mt-2 text-[11.5px] font-medium text-red-500">
                        {reviewError}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="btn-lime mt-4 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {reviewSubmitting ? 'در حال ثبت...' : 'ثبت نظر'}
                    </button>
                  </form>
                ) : (
                  <p className="text-[12.5px] text-muted">
                    برای ثبت نظر
                    <Link
                      to="/login"
                      className="mx-1 font-medium text-ink underline-offset-4 hover:text-lime-dark hover:underline"
                    >
                      وارد حساب کاربری
                    </Link>
                    شوید.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Related products */}
      {related.length ? (
        <section aria-label="محصولات مشابه" className="mt-12 lg:mt-16">
          <h2 className="section-title mb-5">محصولات مشابه</h2>
          <ProductGrid products={related} columns={4} />
        </section>
      ) : null}

      {/* Recently viewed */}
      {recentItems.length ? (
        <section aria-label="اخیراً دیده شده" className="mt-12 lg:mt-16">
          <h2 className="section-title mb-5">اخیراً دیده شده</h2>
          <ProductGrid products={recentItems} columns={4} />
        </section>
      ) : null}

      {/* Zoom modal */}
      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.name} size="lg">
        <div className="bg-cloud">
          {images[activeImage] ? (
            <img
              src={images[activeImage]}
              alt={product.name}
              loading="lazy"
              className="mx-auto max-h-[70vh] w-full object-contain"
            />
          ) : null}
        </div>
        {images.length > 1 ? (
          <div className="flex justify-center gap-2 p-4">
            {images.slice(0, 4).map((image, index) => (
              <button
                key={image || index}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`نمایش تصویر ${toPersianDigits(index + 1)}`}
                aria-pressed={activeImage === index}
                className={`aspect-square w-14 overflow-hidden rounded-md border bg-cloud transition-all ${
                  activeImage === index ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-muted'
                }`}
              >
                <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
