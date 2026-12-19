import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ items: [] });

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: session.id },
    include: { product: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({
    items: rows.map((row) => ({
      id: row.product.id,
      slug: row.product.slug,
      name: row.product.name,
      image: row.product.images[0]?.url || '',
      price: row.product.price,
      compareAtPrice: row.product.compareAtPrice,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { productId } = await request.json().catch(() => ({ productId: null }));
  if (!productId) return NextResponse.json({ error: 'محصول نامعتبر' }, { status: 400 });

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.id, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, saved: false });
  }

  await prisma.wishlistItem.create({ data: { userId: session.id, productId } });
  return NextResponse.json({ ok: true, saved: true });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  if (!productId) return NextResponse.json({ error: 'محصول نامعتبر' }, { status: 400 });

  await prisma.wishlistItem.deleteMany({ where: { userId: session.id, productId } });
  return NextResponse.json({ ok: true });
}
