import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { megaContent } from '../../lib/nav.js';

const brandLinks = [
  { label: 'Nike', to: '/products?brand=nike' },
  { label: 'Adidas', to: '/products?brand=adidas' },
  { label: 'New Balance', to: '/products?brand=new-balance' },
  { label: 'Jordan', to: '/products?brand=jordan' },
  { label: 'Converse', to: '/products?brand=converse' },
];

export default function MegaMenu({ menuKey, onNavigate }) {
  const data = megaContent[menuKey];
  if (!data) return null;

  return (
    <div className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-pop lg:block">
      <div className="container-x grid grid-cols-4 gap-8 py-7">
        <div>
          <h3 className="mb-3 text-[12px] font-bold text-ink">دسته‌بندی‌ها</h3>
          <ul className="space-y-2">
            {data.categories.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className="text-[12px] text-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-[12px] font-bold text-ink">برندها</h3>
          <ul className="space-y-2">
            {brandLinks.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className="text-[12px] text-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-[12px] font-bold text-ink">پیشنهاد استراید</h3>
          <ul className="space-y-2">
            <li>
              <Link to="/products?sort=popular" onClick={onNavigate} className="text-[12px] text-muted hover:text-ink">
                پرفروش‌ترین‌ها
              </Link>
            </li>
            <li>
              <Link to="/products?sale=1" onClick={onNavigate} className="text-[12px] text-muted hover:text-ink">
                تخفیف‌های ویژه
              </Link>
            </li>
            <li>
              <Link to="/products?sort=newest" onClick={onNavigate} className="text-[12px] text-muted hover:text-ink">
                تازه رسیده‌ها
              </Link>
            </li>
            <li>
              <Link to="/brands" onClick={onNavigate} className="text-[12px] text-muted hover:text-ink">
                همه برندها
              </Link>
            </li>
          </ul>
        </div>

        <Link
          to={data.categories[0].to}
          onClick={onNavigate}
          className="group relative overflow-hidden rounded-lg bg-cloud"
        >
          <img
            src="/images/cat-casual.jpg"
            alt={data.title}
            className="h-32 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
            <span className="text-[12px] font-bold text-white">کالکشن {data.title}</span>
            <ArrowLeft className="h-3.5 w-3.5 text-white" />
          </div>
        </Link>
      </div>
    </div>
  );
}
