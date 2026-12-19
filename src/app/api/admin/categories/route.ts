import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const GROUPS = ['bags', 'shoes', 'accessories'];

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'داده ارسالی نامعتبر است.' }, { status: 400 });

  const name = String(body.name ?? '').trim();
  if (!name) return NextResponse.json({ error: 'نام دسته‌بندی الزامی است.' }, { status: 400 });

  const slug = slugify(String(body.slug ?? '').trim() || name) || `category-${Date.now()}`;
  const group = GROUPS.includes(String(body.group ?? '')) ? String(body.group) : 'bags';

  try {
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: 'این نامک قبلاً برای دسته‌بندی دیگری استفاده شده است.' },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        nameEn: body.nameEn ? String(body.nameEn).trim() : null,
        description: body.description ? String(body.description).trim() : null,
        image: body.image ? String(body.image).trim() : null,
        group,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        featured: body.featured === undefined ? true : Boolean(body.featured),
      },
    });

    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'ایجاد دسته‌بندی ناموفق بود.' }, { status: 500 });
  }
}