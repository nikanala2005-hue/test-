"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ensureCart, getCartSummary } from "@/lib/cart";

export type CartActionResult =
  | { ok: true; cart: Awaited<ReturnType<typeof getCartSummary>> }
  | { ok: false; error: string };

export async function fetchCartAction() {
  return getCartSummary();
}

export async function addToCartAction(input: {
  productId: string;
  quantity?: number;
  variant?: string | null;
}): Promise<CartActionResult> {
  const product = await prisma.product.findUnique({ where: { id: input.productId } });
  if (!product || !product.isActive) return { ok: false, error: "این محصول در دسترس نیست." };
  if (product.stock < 1) return { ok: false, error: "این محصول فعلاً موجود نیست." };

  const cart = await ensureCart();
  const variant = input.variant || null;
  const qty = Math.max(1, Math.min(input.quantity ?? 1, 10));
  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId: product.id, variant },
  });

  const desired = (existing?.quantity ?? 0) + qty;
  if (desired > product.stock) {
    return { ok: false, error: `حداکثر ${product.stock} عدد از این محصول موجود است.` };
  }

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: desired } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: product.id, quantity: qty, variant },
    });
  }

  revalidatePath("/", "layout");
  return { ok: true, cart: await getCartSummary() };
}

export async function updateCartItemAction(itemId: string, quantity: number): Promise<CartActionResult> {
  const cart = await ensureCart();
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: true },
  });
  if (!item) return { ok: false, error: "این آیتم در سبد خرید شما نیست." };

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    const capped = Math.min(quantity, Math.max(item.product.stock, 1));
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: capped } });
  }

  revalidatePath("/", "layout");
  return { ok: true, cart: await getCartSummary() };
}

export async function removeCartItemAction(itemId: string): Promise<CartActionResult> {
  const cart = await ensureCart();
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  revalidatePath("/", "layout");
  return { ok: true, cart: await getCartSummary() };
}

export async function clearCartAction(): Promise<CartActionResult> {
  const cart = await ensureCart();
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  revalidatePath("/", "layout");
  return { ok: true, cart: await getCartSummary() };
}

export async function validateCouponAction(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });
  if (!coupon || !coupon.isActive) return { ok: false as const, error: "کد تخفیف معتبر نیست." };
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { ok: false as const, error: "این کد تخفیف منقضی شده است." };
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return { ok: false as const, error: "ظرفیت استفاده از این کد تکمیل شده است." };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false as const,
      error: `این کد برای خرید بالای ${new Intl.NumberFormat("fa-IR").format(coupon.minSubtotal)} تومان است.`,
    };
  }
  const discount =
    coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  return { ok: true as const, code: coupon.code, discount };
}
