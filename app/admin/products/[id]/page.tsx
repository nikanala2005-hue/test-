import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toFaDigits } from "@/lib/format";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "ویرایش محصول | مدیریت", robots: { index: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, select: { url: true } },
        variants: { orderBy: { group: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!product) notFound();

  const specs: Record<string, string> =
    product.specs && typeof product.specs === "object" && !Array.isArray(product.specs)
      ? (product.specs as Record<string, string>)
      : {};

  return (
    <div className="space-y-3">
      <h1 className="text-base font-extrabold">ویرایش «{product.name}»</h1>

      <ProductForm
        categories={categories}
        brands={brands}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          subtitle: product.subtitle,
          description: product.description,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock,
          badge: product.badge,
          colors: product.colors,
          materials: product.materials,
          dimensions: product.dimensions,
          images: product.images.map((img) => img.url),
          specs,
          categoryId: product.categoryId,
          brandId: product.brandId,
          isFeatured: product.isFeatured,
          isBestSeller: product.isBestSeller,
          isActive: product.isActive,
        }}
      />

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="mb-2 text-sm font-bold">گزینه‌های محصول</p>
        {product.variants.length === 0 ? (
          <p className="text-[11px] text-muted">گزینه‌ای ثبت نشده است.</p>
        ) : (
          <ul className="divide-y divide-line text-[12px]">
            {product.variants.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-2 py-2">
                <span className="text-muted">{v.group}</span>
                <span>{v.value}</span>
                <span
                  className={`chip text-[9px] ${v.stock <= 5 ? "bg-pink-soft text-primary" : "bg-cream text-muted"}`}
                >
                  {toFaDigits(v.stock)} عدد
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
