import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const CART_COOKIE = "pn_cart";

import type { CartLine, CartSummary } from "@/lib/types";

export type { CartLine, CartSummary };

const EMPTY: CartSummary = { id: null, items: [], count: 0, subtotal: 0, savings: 0 };

function cartCookieOptions() {
  const preview = process.env.BASE44_PREVIEW_MODE === "1";
  return {
    httpOnly: true,
    sameSite: (preview ? "none" : "lax") as "none" | "lax",
    secure: preview,
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  };
}

async function findCart() {
  const user = await getSessionUser();
  const token = (await cookies()).get(CART_COOKIE)?.value;

  if (user) {
    const byUser = await prisma.cart.findFirst({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      include: { items: { include: { product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } } } },
    });
    if (byUser) return byUser;
  }
  if (token) {
    return prisma.cart.findUnique({
      where: { token },
      include: { items: { include: { product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } } } },
    });
  }
  return null;
}

/** Creates the cart for the current visitor when it does not exist yet (server actions only). */
export async function ensureCart() {
  const existing = await findCart();
  if (existing) return existing;

  const user = await getSessionUser();
  const token = randomUUID();
  const cart = await prisma.cart.create({
    data: { token, userId: user?.id ?? null },
    include: { items: { include: { product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } } } },
  });
  (await cookies()).set(CART_COOKIE, token, cartCookieOptions());
  return cart;
}

function linePrice(basePrice: number, variant: string | null, variants: { value: string; priceDelta: number }[]) {
  if (!variant) return basePrice;
  const match = variants.find((v) => v.value === variant);
  return basePrice + (match?.priceDelta ?? 0);
}

export async function getCartSummary(): Promise<CartSummary> {
  const cart = await findCart();
  if (!cart) return EMPTY;

  const productIds = cart.items.map((i) => i.productId);
  const variants = productIds.length
    ? await prisma.productVariant.findMany({ where: { productId: { in: productIds } } })
    : [];

  const items: CartLine[] = cart.items
    .filter((i) => i.product.isActive)
    .map((i) => {
      const unitPrice = linePrice(i.product.price, i.variant, variants.filter((v) => v.productId === i.productId));
      return {
        id: i.id,
        productId: i.productId,
        slug: i.product.slug,
        name: i.product.name,
        image: i.product.images[0]?.url || "/images/products/notebooks.jpg",
        variant: i.variant,
        quantity: i.quantity,
        unitPrice,
        lineTotal: unitPrice * i.quantity,
        stock: i.product.stock,
        price: i.product.price,
        compareAtPrice: i.product.compareAtPrice,
      };
    });

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const savings = items.reduce(
    (s, i) => s + (i.compareAtPrice && i.compareAtPrice > i.price ? (i.compareAtPrice - i.price) * i.quantity : 0),
    0,
  );

  return { id: cart.id, items, count: items.reduce((s, i) => s + i.quantity, 0), subtotal, savings };
}

export async function getWishlistCount() {
  const user = await getSessionUser();
  if (!user) return 0;
  return prisma.wishlistItem.count({ where: { userId: user.id } });
}

export async function getWishlistIds(): Promise<string[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const rows = await prisma.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  return rows.map((r) => r.productId);
}

export const SHIPPING_METHODS = [
  { id: "post", label: "پست پیشتاز", description: "۲ تا ۴ روز کاری", cost: 45000, freeOver: 1000000 },
  { id: "tipax", label: "تیپاکس (پس‌کرایه)", description: "۱ تا ۲ روز کاری — هزینه هنگام تحویل", cost: 0, freeOver: 0 },
  { id: "pickup", label: "تحویل حضوری در تهران", description: "همان روز پس از آماده‌سازی", cost: 0, freeOver: 0 },
] as const;

export function shippingCostFor(methodId: string, subtotal: number) {
  const method = SHIPPING_METHODS.find((m) => m.id === methodId) ?? SHIPPING_METHODS[0];
  if (method.id === "post") return subtotal >= method.freeOver ? 0 : method.cost;
  return 0;
}

const COUPON_COOKIE = "pn_coupon";

/** Reads the applied coupon and re-validates it against the live subtotal. */
export async function getAppliedCoupon(subtotal: number) {
  const code = (await cookies()).get(COUPON_COOKIE)?.value;
  if (!code) return null;

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) return null;
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return null;
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) return null;
  if (subtotal < coupon.minSubtotal) return null;

  const discount =
    coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  return { code: coupon.code, discount, minSubtotal: coupon.minSubtotal };
}

export async function setAppliedCoupon(code: string) {
  const preview = process.env.BASE44_PREVIEW_MODE === "1";
  (await cookies()).set(COUPON_COOKIE, code, {
    httpOnly: true,
    sameSite: preview ? "none" : "lax",
    secure: preview,
    path: "/",
    maxAge: 60 * 60 * 6,
  });
}

export async function clearAppliedCoupon() {
  (await cookies()).delete(COUPON_COOKIE);
}
