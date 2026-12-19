import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const PAYMENT_STATUSES = ['UNPAID', 'PAID', 'REFUNDED'];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'داده ارسالی نامعتبر است.' }, { status: 400 });

  const data: { status?: string; paymentStatus?: string } = {};

  if (body.status !== undefined) {
    const status = String(body.status);
    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: 'وضعیت سفارش نامعتبر است.' }, { status: 400 });
    }
    data.status = status;
  }

  if (body.paymentStatus !== undefined) {
    const paymentStatus = String(body.paymentStatus);
    if (!PAYMENT_STATUSES.includes(paymentStatus)) {
      return NextResponse.json({ error: 'وضعیت پرداخت نامعتبر است.' }, { status: 400 });
    }
    data.paymentStatus = paymentStatus;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'چیزی برای ذخیره ارسال نشده است.' }, { status: 400 });
  }

  try {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'سفارش یافت نشد.' }, { status: 404 });

    const order = await prisma.order.update({ where: { id }, data });
    return NextResponse.json({ ok: true, order });
  } catch {
    return NextResponse.json({ error: 'ذخیره وضعیت سفارش ناموفق بود.' }, { status: 500 });
  }
}