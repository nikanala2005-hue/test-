import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productCardSelect, toCard } from "@/lib/products";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { toFaDigits } from "@/lib/format";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها", robots: { index: false } };

export default async function WishlistPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const rows = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { product: { select: productCardSelect } },
  });

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "علاقه‌مندی‌ها" }]} />
      <div className="mt-3 flex items-end justify-between">
        <div>
          <h1 className="text-xl font-extrabold sm:text-2xl">علاقه‌مندی‌های من</h1>
          <p className="mt-1 text-xs text-muted">{toFaDigits(rows.length)} محصول ذخیره شده است</p>
        </div>
        <Link href="/products" className="text-[11px] font-semibold text-primary hover:underline">
          ادامه خرید
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-16 text-center">
          <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-pink-soft text-primary">
            <Heart size={24} />
          </span>
          <p className="font-bold">لیست علاقه‌مندی‌ها خالی است</p>
          <p className="mt-1 text-xs text-muted">با زدن آیکن قلب روی محصولات، آن‌ها را اینجا ذخیره کنید.</p>
          <Link href="/products" className="btn-primary mt-4 px-5 py-2 text-xs">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {rows.map((row) => (
            <ProductCard key={row.id} product={toCard(row.product)} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}
