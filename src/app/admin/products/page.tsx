import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatNumber, formatPrice, toFa } from '@/lib/format';
import { ProductDeleteButton } from '@/components/admin/ProductDeleteButton';

export const dynamic = 'force-dynamic';

function Flag({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'muted' }) {
  return (
    <span
      className={`inline-block border px-1.5 py-0.5 text-[10px] ${
        tone === 'muted' ? 'border-line bg-cream-100 text-muted' : 'border-line bg-white text-ink'
      }`}
    >
      {children}
    </span>
  );
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? '').trim();

  const products = await prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { nameEn: { contains: query } },
            { sku: { contains: query } },
          ],
        }
      : undefined,
    include: { category: true, images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">فروشگاه</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">محصولات</h1>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus size={15} />
          محصول جدید
        </Link>
      </div>

      <form method="GET" className="mt-6 flex max-w-md items-stretch gap-0">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="جست‌وجو بر اساس نام یا کد کالا…"
            className="field !pr-10"
          />
        </div>
        <button type="submit" className="btn-outline !px-5 !py-3">
          جست‌وجو
        </button>
      </form>

      <div className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-right text-[13px]">
          <thead>
            <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
              <th className="px-4 py-3 font-medium">تصویر</th>
              <th className="px-4 py-3 font-medium">نام</th>
              <th className="px-4 py-3 font-medium">کد کالا</th>
              <th className="px-4 py-3 font-medium">دسته‌بندی</th>
              <th className="px-4 py-3 font-medium">قیمت</th>
              <th className="px-4 py-3 font-medium">موجودی</th>
              <th className="px-4 py-3 font-medium">برچسب‌ها</th>
              <th className="px-4 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[12px] text-muted">
                  محصولی یافت نشد.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-b border-line/70 align-middle last:border-0">
                  <td className="px-4 py-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[0]?.url || '/images/products/bag-01.jpg'}
                      alt={product.name}
                      className="h-12 w-12 border border-line object-cover"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-medium text-ink hover:underline"
                    >
                      {product.name}
                    </Link>
                    {product.nameEn ? (
                      <span className="block text-[11px] text-muted">{product.nameEn}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted">{toFa(product.sku)}</td>
                  <td className="px-4 py-3 text-[12px] text-ink">{product.category?.name ?? '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-[12px] ${
                        product.stock > 0 ? 'text-ink' : 'font-medium text-rose-700'
                      }`}
                    >
                      {formatNumber(product.stock)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {product.featured ? <Flag>ویژه</Flag> : null}
                      {product.bestseller ? <Flag>پرفروش</Flag> : null}
                      {product.isNew ? <Flag>جدید</Flag> : null}
                      {product.isActive ? null : <Flag tone="muted">غیرفعال</Flag>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 whitespace-nowrap">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-[12px] text-ink underline-offset-4 hover:underline"
                      >
                        ویرایش
                      </Link>
                      <ProductDeleteButton id={product.id} name={product.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] text-muted">{formatNumber(products.length)} محصول نمایش داده شده است.</p>
    </div>
  );
}