import { prisma } from '@/lib/prisma';
import { CategoryManager } from '@/components/admin/CategoryManager';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { sortOrder: 'asc' },
  });

  return (
    <div className="mx-auto max-w-5xl">
      <p className="eyebrow">فروشگاه</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">دسته‌بندی‌ها</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}