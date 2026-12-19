import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type ColorInput = { name?: unknown; hex?: unknown };

function buildVariants(colors: ColorInput[], sizes: unknown, stock: number) {
  const validColors = colors
    .map((c) => ({ color: String(c?.name ?? '').trim(), colorHex: String(c?.hex ?? '').trim() }))
    .filter((c) => c.color && c.colorHex);
  const validSizes = Array.isArray(sizes)
    ? sizes.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const sizeList = validSizes.length > 0 ? validSizes : [null];

  const variants: { color: string; colorHex: string; size: string | null; stock: number }[] = [];
  for (const color of validColors) {
    for (const size of sizeList) {
      variants.push({ ...color, size, stock });
    }
  }
  return variants;
}

function buildImages(body: Record<string, unknown>, name: string) {
  const raw = Array.isArray(body.images) ? body.images : [];
  return raw
    .map((img, i) => {
      const item = img as { url?: unknown; alt?: unknown; sortOrder?: unknown };
      return {
        url: String(item?.url ?? '').trim(),
        alt: item?.alt ? String(item.alt).trim() : name,
        sortOrder: typeof item?.sortOrder === 'number' ? item.sortOrder : i,
      };
    })
    .filter((img) => img.url.length > 0);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'داده ارسالی نامعتبر است.' }, { status: 400 });

  const name = String(body.name ?? '').trim();
  const description = String(body.description ?? '').trim();
  const sku = String(body.sku ?? '').trim();
  const categoryId = String(body.categoryId ?? '').trim();
  const price = Number(body.price);
  const stock = Number(body.stock ?? 0);
  const compareAtPrice =
    body.compareAtPrice === null ||
    body.compareAtPrice === undefined ||
    String(body.compareAtPrice).trim() === ''
      ? null
      : Number(body.compareAtPrice);

  if (!name) return NextResponse.json({ error: 'نام محصول الزامی است.' }, { status: 400 });
  if (!sku) return NextResponse.json({ error: 'کد کالا (SKU) الزامی است.' }, { status: 400 });
  if (!categoryId)
    return NextResponse.json({ error: 'انتخاب دسته‌بندی الزامی است.' }, { status: 400 });
  if (!description)
    return NextResponse.json({ error: 'توضیحات محصول الزامی است.' }, { status: 400 });
  if (!Number.isFinite(price) || price <= 0)
    return NextResponse.json({ error: 'قیمت باید عددی بزرگ‌تر از صفر باشد.' }, { status: 400 });
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= 0))
    return NextResponse.json(
      { error: 'قیمت قبل از تخفیف باید عددی بزرگ‌تر از صفر باشد.' },
      { status: 400 }
    );
  if (!Number.isFinite(stock) || stock < 0)
    return NextResponse.json({ error: 'موجودی باید عددی معتبر باشد.' }, { status: 400 });

  const slug = slugify(String(body.slug ?? '').trim() || name) || `product-${Date.now()}`;

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json({ error: 'دسته‌بندی انتخاب‌شده وجود ندارد.' }, { status: 400 });
    }

    if (slug !== existing.slug) {
      const slugTaken = await prisma.product.findUnique({ where: { slug } });
      if (slugTaken) {
        return NextResponse.json(
          { error: 'این نامک قبلاً برای محصول دیگری استفاده شده است.' },
          { status: 409 }
        );
      }
    }

    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productVariant.deleteMany({ where: { productId: id } });

      return tx.product.update({
        where: { id },
        data: {
          name,
          nameEn: body.nameEn ? String(body.nameEn).trim() : null,
          slug,
          categoryId,
          shortDescription: body.shortDescription ? String(body.shortDescription).trim() : null,
          description,
          material: body.material ? String(body.material).trim() : null,
          dimensions: body.dimensions ? String(body.dimensions).trim() : null,
          care: body.care ? String(body.care).trim() : null,
          sku,
          price: Math.round(price),
          compareAtPrice: compareAtPrice === null ? null : Math.round(compareAtPrice),
          stock: Math.round(stock),
          featured: Boolean(body.featured),
          bestseller: Boolean(body.bestseller),
          isNew: Boolean(body.isNew),
          isActive: Boolean(body.isActive),
          images: { create: buildImages(body, name) },
          variants: {
            create: buildVariants((body.colors as ColorInput[]) ?? [], body.sizes, Math.round(stock)),
          },
        },
      });
    });

    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ error: 'ذخیره محصول ناموفق بود.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    });
    if (!existing) return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });

    if (existing._count.orderItems > 0) {
      return NextResponse.json(
        { error: 'این محصول در سفارش‌ها استفاده شده و قابل حذف نیست؛ می‌توانید آن را غیرفعال کنید.' },
        { status: 409 }
      );
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'حذف محصول ناموفق بود.' }, { status: 500 });
  }
}