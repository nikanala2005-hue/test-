"use server";

import { randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getAppliedCoupon, getCartSummary, setAppliedCoupon, clearAppliedCoupon, shippingCostFor, SHIPPING_METHODS } from "@/lib/cart";
import { validateCouponAction } from "@/lib/actions/cart";
import { normalizeDigits } from "@/lib/normalize";

const checkoutSchema = z.object({
  name: z.string().trim().min(3, "نام و نام خانوادگی را کامل وارد کنید."),
  email: z.string().trim().email("ایمیل معتبر نیست.").optional().or(z.literal("")),
  phone: z.string().trim().regex(/^09\d{9}$/, "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."),
  province: z.string().trim().min(2, "استان را انتخاب کنید."),
  city: z.string().trim().min(2, "شهر را وارد کنید."),
  postalCode: z.string().trim().regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد."),
  address: z.string().trim().min(10, "آدرس کامل را وارد کنید."),
  note: z.string().trim().max(300).optional(),
  shippingMethod: z.enum(["post", "tipax", "pickup"]),
  paymentMethod: z.enum(["online", "cod"]),
});

export type CheckoutResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string; fields?: Record<string, string> };

export async function placeOrderAction(raw: Record<string, string>): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse({
    ...raw,
    phone: normalizeDigits(raw.phone ?? ""),
    postalCode: normalizeDigits(raw.postalCode ?? ""),
  });

  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((issue) => {
      const key = String(issue.path[0]);
      if (!fields[key]) fields[key] = issue.message;
    });
    return { ok: false, error: "اطلاعات وارد شده کامل نیست.", fields };
  }

  const data = parsed.data;
  const cart = await getCartSummary();
  if (cart.items.length === 0) return { ok: false, error: "سبد خرید شما خالی است." };

  for (const item of cart.items) {
    if (item.quantity > item.stock) {
      return { ok: false, error: `موجودی «${item.name}» کافی نیست. سبد خرید را به‌روزرسانی کنید.` };
    }
  }

  const shippingCost = shippingCostFor(data.shippingMethod, cart.subtotal);
  const coupon = await getAppliedCoupon(cart.subtotal);
  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, cart.subtotal + shippingCost - discount);

  const user = await getSessionUser();
  const orderNumber = `PN-${new Date().getFullYear().toString().slice(2)}${randomInt(100000, 999999)}`;
  const trackingCode = `TRK${randomInt(1000000, 9999999)}`;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: user?.id ?? null,
        customerName: data.name,
        email: data.email || null,
        phone: data.phone,
        province: data.province,
        city: data.city,
        postalCode: data.postalCode,
        address: data.address,
        note: data.note || null,
        shippingMethod: SHIPPING_METHODS.find((m) => m.id === data.shippingMethod)?.label ?? "پست پیشتاز",
        shippingCost,
        subtotal: cart.subtotal,
        discount,
        couponCode: coupon?.code ?? null,
        total,
        status: "PENDING",
        paymentStatus: "PENDING",
        trackingCode,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            name: item.name,
            image: item.image,
            variant: item.variant,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
          })),
        },
        payment: {
          create: {
            provider: data.paymentMethod === "online" ? "pending-gateway" : "cash-on-delivery",
            status: "PENDING",
            amount: total,
          },
        },
      },
    });

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    if (coupon) {
      await tx.coupon.update({ where: { code: coupon.code }, data: { usedCount: { increment: 1 } } });
    }

    if (cart.id) {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    return created;
  });

  await clearAppliedCoupon();
  revalidatePath("/", "layout");
  return { ok: true, orderNumber: order.orderNumber };
}

export async function applyCouponAction(code: string, subtotal: number) {
  const result = await validateCouponAction(code, subtotal);
  if (!result.ok) return result;
  await setAppliedCoupon(result.code);
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return result;
}

export async function removeCouponAction() {
  await clearAppliedCoupon();
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { ok: true as const };
}
