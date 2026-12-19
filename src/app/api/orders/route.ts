import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { SHIPPING_METHODS } from '@/lib/constants';
import { orderNumber } from '@/lib/utils';

type IncomingItem = { productId: string; color?: string | null; size?: string | null; quantity: number };

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();

    const items: IncomingItem[] = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'سبد خرید خالی است' }, { status: 400 });
    }

    const customer = body.customer || {};
    const address = body.address || {};
    const name = String(customer.name || '').trim();
    const email = String(customer.email || '').trim();
    const phone = String(customer.phone || '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    const province = String(address.province || '').trim();
    const city = String(address.city || '').trim();
    const postalCode = String(address.postalCode || '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    const line = String(address.line || '').trim();

    if (name.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^09\d{9}$/.test(phone)) {
      return NextResponse.json({ error: 'اطلاعات مشتری نامعتبر است' }, { status: 400 });
    }
    if (!province || city.length < 2 || !/^\d{10}$/.test(postalCode) || line.length < 10) {
      return NextResponse.json({ error: 'آدرس ارسال نامعتبر است' }, { status: 400 });
    }

    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 }, variants: true },
    });

    const orderItems: {
      productId: string;
      name: string;
      color: string | null;
      size: string | null;
      image: string | null;
      unitPrice: number;
      quantity: number;
    }[] = [];

    let subtotal = 0;

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product || !product.isActive) {
        return NextResponse.json({ error: 'یکی از محصولات سبد موجود نیست' }, { status: 400 });
      }
      const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, 10));
      const variant = product.variants.find(
        (v) => (!item.color || v.color === item.color) && (v.size || null) === (item.size || null)
      );
      if (product.variants.length > 0 && !variant) {
        return NextResponse.json({ error: `ترکیب انتخاب‌شده برای «${product.name}» موجود نیست` }, { status: 400 });
      }
      if (variant && variant.stock < quantity) {
        return NextResponse.json({ error: `موجودی «${product.name}» کافی نیست` }, { status: 400 });
      }

      subtotal += product.price * quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        color: item.color || variant?.color || null,
        size: item.size || variant?.size || null,
        image: product.images[0]?.url || null,
        unitPrice: product.price,
        quantity,
      });
    }

    // Coupon (re-validated on the server)
    let discount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: String(body.couponCode).toUpperCase() } });
      if (coupon && coupon.active && subtotal >= coupon.minSubtotal) {
        discount =
          coupon.type === 'PERCENT' ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
        couponCode = coupon.code;
      }
    }

    const method = SHIPPING_METHODS.find((m) => m.id === body.shippingMethod) || SHIPPING_METHODS[0];
    const shippingCost = subtotal >= 5000000 && method.id !== 'pickup' ? 0 : method.price;
    const total = Math.max(0, subtotal - discount) + shippingCost;

    const number = orderNumber();

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          number,
          userId: session?.id || null,
          customerName: name,
          email,
          phone,
          province,
          city,
          postalCode,
          address: line,
          note: address.note ? String(address.note) : null,
          shippingMethod: method.id,
          shippingCost,
          subtotal,
          discount,
          total,
          couponCode,
          status: 'PENDING',
          paymentStatus: 'UNPAID',
          paymentMethod: body.paymentMethod === 'gateway' ? 'gateway' : 'cod',
          items: { create: orderItems },
        },
        include: { items: true },
      });

      for (const item of items) {
        const variant = await tx.productVariant.findFirst({
          where: {
            productId: item.productId,
            ...(item.color ? { color: item.color } : {}),
            ...(item.size ? { size: item.size } : {}),
          },
        });
        if (variant) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: Math.max(0, variant.stock - item.quantity) },
          });
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      return created;
    });

    return NextResponse.json({ ok: true, number: order.number, total: order.total });
  } catch (error) {
    console.error('order error', error);
    return NextResponse.json({ error: 'ثبت سفارش انجام نشد' }, { status: 500 });
  }
}
