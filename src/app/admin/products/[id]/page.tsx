import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
      },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        href="/admin/products"
        className="link-underline inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink"
      >
        <ArrowRight size={14} />
        بازگشت به محصولات
      </Link>
      <p className="eyebrow mt-4">فروشگاه</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">ویرایش محصول</h1>
      <p className="mt-1.5 text-[12px] text-muted">{product.name}</p>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}