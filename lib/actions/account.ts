"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { normalizeDigits } from "@/lib/normalize";

const addressSchema = z.object({
  fullName: z.string().trim().min(3, "نام گیرنده را کامل وارد کنید."),
  phone: z.string().trim().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست."),
  province: z.string().trim().min(2, "استان را وارد کنید."),
  city: z.string().trim().min(2, "شهر را وارد کنید."),
  postalCode: z.string().trim().regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد."),
  address: z.string().trim().min(10, "آدرس کامل را وارد کنید."),
});

export type AddressState = { error?: string; success?: string } | null;

export async function saveAddressAction(_prev: AddressState, formData: FormData): Promise<AddressState> {
  const user = await getSessionUser();
  if (!user) return { error: "ابتدا وارد حساب خود شوید." };

  const id = formData.get("id")?.toString() || null;
  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName")?.toString() ?? "",
    phone: normalizeDigits(formData.get("phone")?.toString() ?? ""),
    province: formData.get("province")?.toString() ?? "",
    city: formData.get("city")?.toString() ?? "",
    postalCode: normalizeDigits(formData.get("postalCode")?.toString() ?? ""),
    address: formData.get("address")?.toString() ?? "",
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const count = await prisma.address.count({ where: { userId: user.id } });
  const isDefault = formData.get("isDefault") === "on" || count === 0;

  if (isDefault) {
    await prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
  }

  if (id) {
    const existing = await prisma.address.findFirst({ where: { id, userId: user.id } });
    if (!existing) return { error: "آدرس یافت نشد." };
    await prisma.address.update({ where: { id }, data: { ...parsed.data, isDefault } });
  } else {
    await prisma.address.create({ data: { ...parsed.data, userId: user.id, isDefault } });
  }

  revalidatePath("/account/addresses");
  return { success: "آدرس ذخیره شد." };
}

export async function deleteAddressAction(id: string) {
  const user = await getSessionUser();
  if (!user) return { ok: false as const };
  await prisma.address.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true as const };
}

export async function setDefaultAddressAction(id: string) {
  const user = await getSessionUser();
  if (!user) return { ok: false as const };
  await prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
  await prisma.address.updateMany({ where: { id, userId: user.id }, data: { isDefault: true } });
  revalidatePath("/account/addresses");
  return { ok: true as const };
}
