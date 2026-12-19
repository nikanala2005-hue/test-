import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  const phone = body.phone ? String(body.phone).trim() : null;

  if (name.length < 3) return NextResponse.json({ error: 'نام را کامل وارد کنید' }, { status: 400 });

  await prisma.user.update({ where: { id: session.id }, data: { name, phone } });
  return NextResponse.json({ ok: true });
}
