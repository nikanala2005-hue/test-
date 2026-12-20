import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeFa } from "@/lib/normalize";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = (searchParams.get("q") || "").slice(0, 60);
  const q = normalizeFa(raw);
  if (q.length < 2) {
    return NextResponse.json({ products: [], categories: [], brands: [] });
  }

  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, searchText: { contains: q } },
      take: 6,
      orderBy: { reviewCount: "desc" },
      select: { name: true, slug: true, price: true, images: { take: 1, select: { url: true } } },
    }),
    prisma.category.findMany({
      where: { isActive: true, name: { contains: raw } },
      take: 4,
      select: { name: true, slug: true },
    }),
    prisma.brand.findMany({
      where: { name: { contains: raw } },
      take: 4,
      select: { name: true, slug: true },
    }),
  ]);

  return NextResponse.json({
    products: products.map((p) => ({
      name: p.name,
      slug: p.slug,
      price: p.price,
      image: p.images[0]?.url || "/images/products/notebooks.svg",
    })),
    categories,
    brands,
  });
}
