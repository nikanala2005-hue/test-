import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { code, subtotal } = await request.json();
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) return NextResponse.json({ error: 'کد تخفیف را وارد کنید' }, { status: 400 });

    const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });
    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: 'کد تخفیف معتبر نیست' }, { status: 404 });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: 'کد تخفیف منقضی شده است' }, { status: 400 });
    }
    const amount = Number(subtotal) || 0;
    if (amount < coupon.minSubtotal) {
      return NextResponse.json(
        { error: `حداقل مبلغ سفارش برای این کد ${new Intl.NumberFormat('fa-IR').format(coupon.minSubtotal)} تومان است` },
        { status: 400 }
      );
    }

    const discount =
      coupon.type === 'PERCENT' ? Math.round((amount * coupon.value) / 100) : Math.min(coupon.value, amount);

    return NextResponse.json({ ok: true, code: coupon.code, discount });
  } catch {
    return NextResponse.json({ error: 'خطا در بررسی کد تخفیف' }, { status: 500 });
  }
}
