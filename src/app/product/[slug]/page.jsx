import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import AddToCart from '@/components/AddToCart';
import Rating from '@/components/Rating';
import ProductCarousel from '@/components/ProductCarousel';
import { CheckIcon, HeadsetIcon, ShieldIcon, TruckIcon } from '@/components/Icons';
import { discountPercent, money, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { rows } = await query('SELECT name, description FROM products WHERE slug = $1', [slug]);
  if (rows.length === 0) return { title: 'محصول یافت نشد | حالاچین' };
  return { title: `${rows[0].name} | حالاچین`, description: rows[0].description };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { rows } = await query('SELECT * FROM products WHERE slug = $1', [slug]);
  const product = rows[0];
  if (!product) notFound();

  const [relatedResult, categoryResult] = await Promise.all([
    query(
      'SELECT * FROM products WHERE category_slug = $1 AND id <> $2 AND is_active = true ORDER BY rating DESC LIMIT 8',
      [product.category_slug, product.id],
    ),
    query('SELECT name FROM categories WHERE slug = $1', [product.category_slug]),
  ]);

  const related = relatedResult.rows;
  const categoryName = categoryResult.rows[0]?.name ?? 'محصولات';
  const off = discountPercent(Number(product.price), Number(product.compare_price));

  return (
    <div className="shell py-6">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="hover:text-brand">
          خانه
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category_slug}`} className="hover:text-brand">
          {categoryName}
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{product.name}</span>
      </nav>

      <div className="card grid gap-6 p-4 sm:p-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl bg-soft">
          <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          {off > 0 ? (
            <span className="absolute right-4 top-4 rounded-full bg-brand px-3 py-1.5 text-xs font-extrabold text-white">
              {toFa(off)}٪ تخفیف
            </span>
          ) : null}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">{product.brand}</span>
            {product.badge ? (
              <span className="rounded-full bg-navy/10 px-2.5 py-1 text-[11px] font-bold text-navy">{product.badge}</span>
            ) : null}
          </div>

          <h1 className="mt-3 text-xl font-black leading-8 text-ink sm:text-2xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-4">
            <Rating value={product.rating} reviews={product.reviews_count} size="md" />
            <span className="text-[11px] text-muted">
              موجودی: <span className="font-bold text-emerald-600">{toFa(product.stock)} عدد</span>
            </span>
          </div>

          <p className="mt-4 text-xs leading-7 text-muted">{product.description}</p>

          <div className="mt-5 flex items-end gap-3 rounded-2xl bg-soft p-4">
            <div>
              {off > 0 ? (
                <div className="text-xs text-slate-400 line-through">{money(product.compare_price)} تومان</div>
              ) : null}
              <div className="text-2xl font-black text-navy">
                {money(product.price)}
                <span className="mr-1 text-xs font-medium text-muted">تومان</span>
              </div>
            </div>
            {off > 0 ? (
              <span className="mb-1 rounded-lg bg-brand px-2 py-1 text-[11px] font-bold text-white">
                {money(Number(product.compare_price) - Number(product.price))} تومان سود شما
              </span>
            ) : null}
          </div>

          <AddToCart product={product} />

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {[
              { icon: TruckIcon, text: 'ارسال ۲۴ ساعته در تهران' },
              { icon: ShieldIcon, text: 'تضمین اصالت کالا' },
              { icon: CheckIcon, text: 'بازگشت ۷ روزه' },
              { icon: HeadsetIcon, text: 'پشتیبانی ۰۲۱-۹۱۰۰۲۲۳۳' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 rounded-xl border border-slate-100 px-3 py-2.5">
                <item.icon className="h-4 w-4 text-brand" />
                <span className="text-[11px] font-bold text-muted">{item.text}</span>
              </div>
            ))}
          </div>

          <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted">برند</dt>
              <dd className="font-bold text-ink">{product.brand}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">دسته‌بندی</dt>
              <dd className="font-bold text-ink">{categoryName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">کد محصول</dt>
              <dd className="font-bold text-ink">HC-{toFa(1000 + product.id)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-6 card p-5 sm:p-6">
        <h2 className="section-title">
          <span className="h-6 w-1.5 rounded-full bg-brand" />
          مشخصات و توضیحات
        </h2>
        <p className="mt-3 text-xs leading-7 text-muted">{product.description}</p>
        <p className="mt-3 text-xs leading-7 text-muted">
          این محصول با گارانتی اصالت کالا و امکان بازگشت هفت‌روزه عرضه می‌شود. برای انتخاب سایز درست، جدول اندازه را
          مطالعه کنید یا با پشتیبانی تماس بگیرید.
        </p>
      </section>

      {related.length > 0 ? (
        <section className="mt-8">
          <h2 className="section-title mb-4">
            <span className="h-6 w-1.5 rounded-full bg-brand" />
            محصولات مشابه
          </h2>
          <ProductCarousel products={related} />
        </section>
      ) : null}
    </div>
  );
}
