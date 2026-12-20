import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { toFa } from '../lib/format';
import Seo from '../components/Seo';

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/brands')
      .then((data) => setBrands(data.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Seo title="برندها" description="برندهای معتبر قطعات یدکی خودرو در فروشگاه اتو درایو." />
      <div className="page-head">
        <div className="container">
          <h1>برندهای معتبر</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <span>برندها</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '34px 0 50px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Loader2 className="spin" size={24} style={{ color: '#D71920' }} />
          </div>
        ) : (
          <div className="brand-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {brands.map((brand) => (
              <Link
                to={`/brands/${brand.slug}`}
                key={brand.id}
                className="panel"
                style={{ textAlign: 'center', transition: 'border-color .2s, box-shadow .2s' }}
              >
                <div style={{ fontSize: 21, fontWeight: 900, letterSpacing: 0.6, color: '#1a1a1a' }}>
                  {brand.logoText || brand.name}
                </div>
                <div style={{ fontSize: 11.5, color: '#8a8a8a', marginTop: 4 }}>
                  {brand.country || 'بین‌المللی'} · {toFa(brand.productCount)} محصول
                </div>
                <p style={{ fontSize: 11.5, color: '#777', marginTop: 8, lineHeight: 1.9, minHeight: 42 }}>
                  {brand.description}
                </p>
                <span className="link-more" style={{ fontSize: 11.5 }}>
                  مشاهده محصولات <ArrowLeft size={12} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
