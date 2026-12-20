"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export type ReviewState = { error?: string; success?: string } | null;

export async function addReviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await getSessionUser();
  if (!user) return { error: "برای ثبت نظر ابتدا وارد حساب خود شوید." };

  const productId = formData.get("productId")?.toString() ?? "";
  const rating = Number(formData.get("rating"));
  const body = formData.get("body")?.toString().trim() ?? "";

  if (!z.string().min(1).safeParse(productId).success) return { error: "محصول مشخص نیست." };
  if (!rating || rating < 1 || rating > 5) return { error: "امتیاز را انتخاب کنید." };
  if (body.length < 10) return { error: "متن نظر باید حداقل ۱۰ کاراکتر باشد." };

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { slug: true } });
  if (!product) return { error: "محصول یافت نشد." };

  const existing = await prisma.review.findFirst({ where: { productId, userId: user.id } });
  if (existing) return { error: "شما قبلاً برای این محصول نظر ثبت کرده‌اید." };

  await prisma.review.create({
    data: { productId, userId: user.id, authorName: user.name, rating, body, isSample: false },
  });

  const aggregate = await prisma.review.aggregate({
    where: { productId, isApproved: true },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: Math.round((aggregate._avg.rating ?? 0) * 10) / 10,
      reviewCount: aggregate._count._all,
    },
  });

  revalidatePath(`/products/${product.slug}`);
  return { success: "نظر شما ثبت شد. سپاس از همراهی!" };
}
