import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();
    const productId = String(body.productId || '');
    const rating = Number(body.rating);
    const text = String(body.body || '').trim();
    const authorName = String(body.authorName || '').trim();

    if (!productId) return NextResponse.json({ error: 'محصول نامعتبر' }, { status: 400 });
    if (!(rating >= 1 && rating <= 5)) return NextResponse.json({ error: 'امتیاز نامعتبر' }, { status: 400 });
    if (text.length < 10) return NextResponse.json({ error: 'متن نظر کوتاه است' }, { status: 400 });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ error: 'محصول یافت نشد' }, { status: 404 });

    await prisma.review.create({
      data: {
        productId,
        userId: session?.id || null,
        authorName: session?.name || authorName || 'کاربر ماجوری',
        rating,
        body: text,
      },
    });

    const aggregate = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { _all: true },
    });

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Number((aggregate._avg.rating || rating).toFixed(1)),
        reviewCount: aggregate._count._all,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'ثبت نظر ناموفق بود' }, { status: 500 });
  }
}
