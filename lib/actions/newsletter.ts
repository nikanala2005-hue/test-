"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";

const emailSchema = z.string().trim().toLowerCase().email();

export async function subscribeNewsletterAction(_prev: unknown, formData: FormData) {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: "ایمیل معتبر نیست." };

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data },
      update: {},
      create: { email: parsed.data },
    });
  } catch {
    return { error: "ثبت ایمیل انجام نشد. دوباره تلاش کنید." };
  }
  return { success: "عضویت شما در خبرنامه PaperNest ثبت شد." };
}
