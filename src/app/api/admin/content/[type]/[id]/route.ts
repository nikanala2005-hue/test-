import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function buildPayload(type: string, body: Record<string, unknown>) {
  if (type === 'slides') {
    const title = String(body.title ?? '').trim();
    const image = String(body.image ?? '').trim();
    if (!title) return { error: 'عنوان اسلاید الزامی است.' as string, data: null };
    if (!image) return { error: 'آدرس تصویر اسلاید الزامی است.' as string, data: null };
    return {
      error: null,
      data: {
        eyebrow: String(body.eyebrow ?? '').trim(),
        title,
        description: String(body.description ?? '').trim(),
        ctaLabel: String(body.ctaLabel ?? '').trim(),
        ctaHref: String(body.ctaHref ?? '').trim(),
        image,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      } as Record<string, unknown>,
    };
  }

  if (type === 'banners') {
    const title = String(body.title ?? '').trim();
    const image = String(body.image ?? '').trim();
    if (!title) return { error: 'عنوان بنر الزامی است.' as string, data: null };
    if (!image) return { error: 'آدرس تصویر بنر الزامی است.' as string, data: null };
    return {
      error: null,
      data: {
        placement: String(body.placement ?? 'home-collection').trim() || 'home-collection',
        title,
        subtitle: String(body.subtitle ?? '').trim(),
        ctaLabel: String(body.ctaLabel ?? '').trim(),
        ctaHref: String(body.ctaHref ?? '').trim(),
        image,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      } as Record<string, unknown>,
    };
  }

  if (type === 'posts') {
    const title = String(body.title ?? '').trim();
    const bodyText = String(body.body ?? '').trim();
    const image = String(body.image ?? '').trim();
    const categoryId = String(body.categoryId ?? '').trim();
    if (!title) return { error: 'عنوان مقاله الزامی است.' as string, data: null };
    if (!bodyText) return { error: 'متن مقاله الزامی است.' as string, data: null };
    if (!image) return { error: 'آدرس تصویر مقاله الزامی است.' as string, data: null };
    if (!categoryId) return { error: 'انتخاب دسته مجله الزامی است.' as string, data: null };
    return {
      error: null,
      data: {
        slug: slugify(String(body.slug ?? '').trim() || title) || `post-${Date.now()}`,
        title,
        excerpt: String(body.excerpt ?? '').trim(),
        body: bodyText,
        categoryId,
        image,
        readMinutes: Number.isFinite(Number(body.readMinutes)) ? Number(body.readMinutes) : 5,
      } as Record<string, unknown>,
    };
  }

  return { error: 'نوع محتوا نامعتبر است.' as string, data: null };
}

export async function PUT(req: Request, { params }: { params: Promise<{ type: string; id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { type, id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'داده ارسالی نامعتبر است.' }, { status: 400 });

  const { error, data } = buildPayload(type, body);
  if (error || !data) return NextResponse.json({ error }, { status: 400 });

  try {
    if (type === 'slides') {
      const existing = await prisma.heroSlide.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: 'اسلاید یافت نشد.' }, { status: 404 });
      const slide = await prisma.heroSlide.update({ where: { id }, data });
      return NextResponse.json({ ok: true, slide });
    }

    if (type === 'banners') {
      const existing = await prisma.banner.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: 'بنر یافت نشد.' }, { status: 404 });
      const banner = await prisma.banner.update({ where: { id }, data });
      return NextResponse.json({ ok: true, banner });
    }

    if (type === 'posts') {
      const existing = await prisma.blogPost.findUnique({ where: { id } });
      if (!existing) return NextResponse.json({ error: 'مقاله یافت نشد.' }, { status: 404 });
      const category = await prisma.blogCategory.findUnique({ where: { id: String(data.categoryId) } });
      if (!category) {
        return NextResponse.json({ error: 'دسته مجله انتخاب‌شده وجود ندارد.' }, { status: 400 });
      }
      if (data.slug !== existing.slug) {
        const slugTaken = await prisma.blogPost.findUnique({ where: { slug: String(data.slug) } });
        if (slugTaken) {
          return NextResponse.json({ error: 'این نامک قبلاً استفاده شده است.' }, { status: 409 });
        }
      }
      const post = await prisma.blogPost.update({ where: { id }, data });
      return NextResponse.json({ ok: true, post });
    }

    return NextResponse.json({ error: 'نوع محتوا نامعتبر است.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'ذخیره محتوا ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ type: string; id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { type, id } = await params;

  try {
    if (type === 'slides') {
      await prisma.heroSlide.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }
    if (type === 'banners') {
      await prisma.banner.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }
    if (type === 'posts') {
      await prisma.blogPost.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: 'نوع محتوا نامعتبر است.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'حذف محتوا ناموفق بود.' }, { status: 500 });
  }
}