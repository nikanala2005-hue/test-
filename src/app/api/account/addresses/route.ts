import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const required = ['fullName', 'phone', 'province', 'city', 'postalCode', 'line'];
  for (const key of required) {
    if (!body[key] || String(body[key]).trim().length < 2) {
      return NextResponse.json({ error: 'همه فیلدهای آدرس الزامی است' }, { status: 400 });
    }
  }

  const count = await prisma.address.count({ where: { userId: session.id } });
  await prisma.address.create({
    data: {
      userId: session.id,
      title: body.title || 'آدرس من',
      fullName: String(body.fullName),
      phone: String(body.phone),
      province: String(body.province),
      city: String(body.city),
      postalCode: String(body.postalCode),
      line: String(body.line),
      isDefault: count === 0,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'آدرس نامعتبر' }, { status: 400 });

  await prisma.address.deleteMany({ where: { id, userId: session.id } });
  return NextResponse.json({ ok: true });
}
