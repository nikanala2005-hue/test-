import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { sortOrder: 'asc' },
  });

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
      <h1 className="mt-2 text-2xl font-semibold text-ink">محصول جدید</h1>
      <ProductForm categories={categories} />
    </div>
  );
}