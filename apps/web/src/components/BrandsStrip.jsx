import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toFa } from '../lib/format';

export default function BrandsStrip({ brands = [] }) {
  if (!brands.length) return null;
  const featured = brands.slice(0, 6);
  return (
    <section className="section section--tight">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">برندهای معتبر</h2>
            <p className="section-sub">قطعات اورجینال از برندهای شناخته‌شده جهانی</p>
          </div>
          <Link to="/brands" className="link-more">
            همه برندها <ArrowLeft size={13} />
          </Link>
        </div>
        <div className="brand-grid">
          {featured.map((brand) => (
            <Link to={`/brands/${brand.slug}`} className="brand-tile" key={brand.id}>
              <div>
                {brand.logoText || brand.name}
                <small>
                  {brand.country || 'بین‌المللی'} · {toFa(brand.productCount)} محصول
                </small>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
