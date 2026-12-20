"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  getSessionUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { normalizeDigits } from "@/lib/normalize";

export type AuthState = { error?: string; success?: string } | null;

const emailSchema = z.string().trim().toLowerCase().email("ایمیل معتبر نیست.");
const passwordSchema = z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.");

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const password = formData.get("password")?.toString() ?? "";
  if (!email.success) return { error: "ایمیل معتبر نیست." };
  if (!password) return { error: "رمز عبور را وارد کنید." };

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "ایمیل یا رمز عبور اشتباه است." };
  }

  await createSession(user.id);
  await attachCartToUser(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/account");
}

async function attachCartToUser(userId: string) {
  const { cookies } = await import("next/headers");
  const token = (await cookies()).get("pn_cart")?.value;
  if (!token) return;
  const guestCart = await prisma.cart.findUnique({ where: { token }, include: { items: true } });
  if (!guestCart) return;
  const userCart = await prisma.cart.findFirst({ where: { userId }, include: { items: true } });

  if (!userCart) {
    await prisma.cart.update({ where: { id: guestCart.id }, data: { userId } });
    return;
  }
  for (const item of guestCart.items) {
    const existing = userCart.items.find((i) => i.productId === item.productId && i.variant === item.variant);
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: userCart.id, productId: item.productId, variant: item.variant, quantity: item.quantity },
      });
    }
  }
  await prisma.cart.delete({ where: { id: guestCart.id } });
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = formData.get("name")?.toString().trim() ?? "";
  const email = emailSchema.safeParse(formData.get("email"));
  const phone = normalizeDigits(formData.get("phone")?.toString().trim() ?? "");
  const password = passwordSchema.safeParse(formData.get("password")?.toString() ?? "");
  const confirm = formData.get("confirm")?.toString() ?? "";

  if (name.length < 3) return { error: "نام و نام خانوادگی را کامل وارد کنید." };
  if (!email.success) return { error: "ایمیل معتبر نیست." };
  if (!/^09\d{9}$/.test(phone)) return { error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد." };
  if (!password.success) return { error: password.error.issues[0].message };
  if (password.data !== confirm) return { error: "رمز عبور و تکرار آن یکسان نیست." };

  const exists = await prisma.user.findUnique({ where: { email: email.data } });
  if (exists) return { error: "این ایمیل قبلاً ثبت شده است. وارد شوید." };

  const user = await prisma.user.create({
    data: {
      name,
      email: email.data,
      phone,
      passwordHash: await hashPassword(password.data),
      role: "CUSTOMER",
    },
  });

  await createSession(user.id);
  await attachCartToUser(user.id);
  redirect("/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const user = await getSessionUser();
  if (!user) return { error: "برای ویرایش پروفایل وارد شوید." };

  const name = formData.get("name")?.toString().trim() ?? "";
  const phone = normalizeDigits(formData.get("phone")?.toString().trim() ?? "");
  if (name.length < 3) return { error: "نام و نام خانوادگی را کامل وارد کنید." };
  if (phone && !/^09\d{9}$/.test(phone)) return { error: "شماره موبایل معتبر نیست." };

  await prisma.user.update({ where: { id: user.id }, data: { name, phone: phone || null } });
  revalidatePath("/account");
  return { success: "اطلاعات حساب شما به‌روزرسانی شد." };
}

export async function changePasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const user = await getSessionUser();
  if (!user) return { error: "ابتدا وارد حساب خود شوید." };

  const current = formData.get("current")?.toString() ?? "";
  const next = passwordSchema.safeParse(formData.get("next")?.toString() ?? "");
  if (!next.success) return { error: next.error.issues[0].message };

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(current, dbUser.passwordHash))) {
    return { error: "رمز عبور فعلی درست نیست." };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next.data) } });
  return { success: "رمز عبور شما تغییر کرد." };
}

/**
 * Password recovery. Email delivery is not configured for this store, so the
 * account is verified with the registered email + mobile number instead of a
 * mailed reset link.
 */
export async function recoverPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const phone = normalizeDigits(formData.get("phone")?.toString().trim() ?? "");
  const password = passwordSchema.safeParse(formData.get("password")?.toString() ?? "");
  if (!email.success) return { error: "ایمیل معتبر نیست." };
  if (!/^09\d{9}$/.test(phone)) return { error: "شماره موبایل ثبت‌شده را وارد کنید." };
  if (!password.success) return { error: password.error.issues[0].message };

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user || user.phone !== phone) {
    return { error: "حسابی با این ایمیل و شماره موبایل پیدا نشد." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password.data) },
  });
  return { success: "رمز عبور شما بازنشانی شد. اکنون می‌توانید وارد شوید." };
}
