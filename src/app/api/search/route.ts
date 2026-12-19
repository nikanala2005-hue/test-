import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json({ items: [] });

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      OR: [
        { name: { contains: q } },
        { nameEn: { contains: q } },
        { category: { name: { contains: q } } },
      ],
    },
    include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 }, category: true },
    take: 6,
  });

  return NextResponse.json({
    items: products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: p.images[0]?.url || '',
      category: p.category.name,
    })),
  });
}
