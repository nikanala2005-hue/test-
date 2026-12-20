import { Prisma } from "@prisma/client";
import type { ProductCardData } from "@/lib/types";

export const productCardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  compareAtPrice: true,
  rating: true,
  reviewCount: true,
  badge: true,
  stock: true,
  isBestSeller: true,
  images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { url: true, alt: true } },
  category: { select: { name: true } },
} satisfies Prisma.ProductSelect;

export function toCard(p: any): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    rating: p.rating,
    reviewCount: p.reviewCount,
    badge: p.badge ?? null,
    stock: p.stock,
    image: p.images?.[0]?.url || "/images/products/notebooks.svg",
    categoryName: p.category?.name,
    isBestSeller: p.isBestSeller,
  };
}

export const SORT_OPTIONS = [
  { id: "newest", label: "جدیدترین" },
  { id: "bestseller", label: "پرفروش‌ترین" },
  { id: "cheap", label: "ارزان‌ترین" },
  { id: "expensive", label: "گران‌ترین" },
  { id: "popular", label: "محبوب‌ترین" },
] as const;

export function sortToOrderBy(sort: string): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "cheap":
      return [{ price: "asc" }];
    case "expensive":
      return [{ price: "desc" }];
    case "bestseller":
      return [{ isBestSeller: "desc" }, { reviewCount: "desc" }];
    case "popular":
      return [{ rating: "desc" }, { reviewCount: "desc" }];
    default:
      return [{ createdAt: "desc" }];
  }
}

export const PAGE_SIZE = 12;
