import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, PackageSearch } from 'lucide-react';
import { api, qs } from '../lib/api';
import { toFa } from '../lib/format';
import ProductCard from '../components/ProductCard';
import QuickView from '../components/QuickView';
import Seo from '../components/Seo';

export default function BrandDetail() {
  const { slug } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quick, setQuick] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([api.get('/brands'), api.get(`/products${qs({ brand: slug, limit: 24 })}`)])
      .then(([brandsData, productsData]) => {
        if (cancelled) return;
        setBrand(brandsData.items.find((b) => b.slug === slug) || null);
        setProducts(productsData.items);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <Loader2 className="spin" size={24} style={{ color: '#D71920' }} />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="container" style={{ padding: '60px 0' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <PackageSearch size={34} style={{ color: '#d5d5d5', marginBottom: 10 }} />
          <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>برند یافت نشد</h2>
          <Link to="/brands" className="btn btn--primary btn--sm">
            همه برندها
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo title={`محصولات ${brand.name}`} description={brand.description} />
      <div className="page-head">
        <div className="container">
          <h1>محصولات {brand.name}</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <Link to="/brands">برندها</Link> <span>/</span>
            <span>{brand.name}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 0 50px' }}>
        <div className="panel" style={{ marginBottom: 22, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 0.6 }}>{brand.logoText || brand.name}</div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontSize: 12.5, color: '#4b4b4b', lineHeight: 2 }}>{brand.description}</div>
            <div style={{ fontSize: 11.5, color: '#8a8a8a', marginTop: 4 }}>
              {brand.country || 'بین‌المللی'} · {toFa(brand.productCount)} محصول موجود
            </div>
          </div>
          <Link to={`/shop?brand=${brand.slug}`} className="btn btn--ghost btn--sm">
            فیلتر در فروشگاه
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="empty">
            <PackageSearch size={30} />
            <h3>محصولی از این برند موجود نیست</h3>
            <Link to="/shop" className="btn btn--primary btn--sm">
              مشاهده سایر محصولات
            </Link>
          </div>
        ) : (
          <div className="product-grid product-grid--4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuick} />
            ))}
          </div>
        )}
      </div>

      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
    </>
  );
}
