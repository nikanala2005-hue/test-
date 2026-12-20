"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function toggleWishlistAction(productId: string) {
  const user = await getSessionUser();
  if (!user) return { ok: false as const, needsLogin: true };

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return { ok: false as const, error: "محصول یافت نشد." };
    await prisma.wishlistItem.create({ data: { userId: user.id, productId } });
  }

  const count = await prisma.wishlistItem.count({ where: { userId: user.id } });
  revalidatePath("/", "layout");
  return { ok: true as const, added: !existing, count };
}
