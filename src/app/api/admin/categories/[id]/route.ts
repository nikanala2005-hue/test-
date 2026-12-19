import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const GROUPS = ['bags', 'shoes', 'accessories'];

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'داده ارسالی نامعتبر است.' }, { status: 400 });

  const name = String(body.name ?? '').trim();
  if (!name) return NextResponse.json({ error: 'نام دسته‌بندی الزامی است.' }, { status: 400 });

  const slug = slugify(String(body.slug ?? '').trim() || name) || `category-${Date.now()}`;

  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'دسته‌بندی یافت نشد.' }, { status: 404 });

    if (slug !== existing.slug) {
      const slugTaken = await prisma.category.findUnique({ where: { slug } });
      if (slugTaken) {
        return NextResponse.json(
          { error: 'این نامک قبلاً برای دسته‌بندی دیگری استفاده شده است.' },
          { status: 409 }
        );
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        nameEn: body.nameEn ? String(body.nameEn).trim() : null,
        description: body.description ? String(body.description).trim() : null,
        image: body.image ? String(body.image).trim() : null,
        group: GROUPS.includes(String(body.group ?? '')) ? String(body.group) : existing.group,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : existing.sortOrder,
        featured: body.featured === undefined ? existing.featured : Boolean(body.featured),
      },
    });

    return NextResponse.json({ ok: true, category });
  } catch {
    return NextResponse.json({ error: 'ذخیره دسته‌بندی ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) return NextResponse.json({ error: 'دسته‌بندی یافت نشد.' }, { status: 404 });

    if (existing._count.products > 0) {
      return NextResponse.json(
        { error: 'این دسته دارای محصول است و قابل حذف نیست؛ ابتدا محصولات را منتقل کنید.' },
        { status: 409 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'حذف دسته‌بندی ناموفق بود.' }, { status: 500 });
  }
}