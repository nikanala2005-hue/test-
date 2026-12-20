import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BrandManager } from "@/components/admin/BrandManager";

export const metadata: Metadata = { title: "مدیریت برندها", robots: { index: false } };

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <BrandManager
      brands={brands.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        description: b.description,
        logo: b.logo,
        products: b._count.products,
      }))}
    />
  );
}
