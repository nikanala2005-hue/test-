import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'ایمیل معتبر نیست' }, { status: 400 });
    }

    const normalized = String(email).toLowerCase().trim();
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: normalized } });
    if (existing) {
      return NextResponse.json({ ok: true, message: 'شما قبلاً در خبرنامه عضو شده‌اید.' });
    }

    await prisma.newsletterSubscriber.create({ data: { email: normalized } });
    return NextResponse.json({ ok: true, message: 'عضویت شما در خبرنامه ماجوری ثبت شد.' });
  } catch {
    return NextResponse.json({ error: 'ثبت ایمیل ناموفق بود' }, { status: 500 });
  }
}
