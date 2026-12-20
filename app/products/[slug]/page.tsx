import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Boxes, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getWishlistIds } from "@/lib/cart";
import { productCardSelect, toCard } from "@/lib/products";
import { discountPercent, formatToman, toFaDigits } from "@/lib/format";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Rating } from "@/components/ui/Rating";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductTabs } from "@/components/product/ProductTabs";
import { ReviewsSection } from "@/components/product/ReviewsSection";
import { ProductCard } from "@/components/product/ProductCard";
import { RecentlyViewed, ViewTracker } from "@/components/product/RecentlyViewed";
import { SectionHeader } from "@/components/home/SectionHeader";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
      category: true,
      brand: true,
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "محصول یافت نشد" };

  return {
    title: product.name,
    description: product.subtitle ?? product.description.slice(0, 150),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.name,
      description: product.subtitle ?? product.description.slice(0, 150),
      images: product.images[0]?.url ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [reviews, related, wishlistIds, user] = await Promise.all([
    prisma.review.findMany({
      where: { productId: product.id, isApproved: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
      orderBy: { reviewCount: "desc" },
      take: 5,
      select: productCardSelect,
    }),
    getWishlistIds(),
    getSessionUser(),
  ]);

  const specs = (product.specs as Record<string, string> | null) ?? {};
  const discount = discountPercent(product.price, product.compareAtPrice);
  const canReview = !!user && !reviews.some((r) => r.userId === user.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand?.name ?? "PaperNest" },
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: product.price * 10,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `/products/${product.slug}`,
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <div className="container-page py-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { label: "محصولات", href: "/products" },
          { label: product.category.name, href: `/products?category=${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <ProductGallery images={product.images.map((i) => ({ url: i.url, alt: i.alt }))} />

        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {product.brand && (
              <Link
                href={`/products?brand=${product.brand.slug}`}
                className="chip bg-blue-soft/60 text-navy transition hover:bg-blue-soft"
              >
                <Tag size={11} /> {product.brand.name}
              </Link>
            )}
            <span className="chip bg-cream text-muted">کد کالا: {product.sku}</span>
            {product.badge && <span className="chip bg-yellow/50 text-navy">{product.badge}</span>}
          </div>

          <h1 className="mt-3 text-xl font-extrabold leading-9 text-ink md:text-2xl">{product.name}</h1>
          {product.subtitle && <p className="mt-1.5 text-[13px] leading-6 text-muted">{product.subtitle}</p>}

          <div className="mt-3 flex items-center gap-3">
            <Rating value={product.rating} count={product.reviewCount} />
            <span className="text-[11px] text-muted">|</span>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <Boxes size={13} /> {toFaDigits(product.stock)} عدد در انبار
            </span>
          </div>

          <div className="mt-4 border-y border-line py-4">
            <ProductPurchase
              productId={product.id}
              basePrice={product.price}
              compareAtPrice={product.compareAtPrice}
              stock={product.stock}
              variants={product.variants.map((v) => ({
                id: v.id,
                group: v.group,
                value: v.value,
                priceDelta: v.priceDelta,
                stock: v.stock,
              }))}
              wishlisted={wishlistIds.includes(product.id)}
              shippingNote={product.shippingNote}
              returnPolicy={product.returnPolicy}
            />
          </div>

          {discount > 0 && (
            <p className="mt-3 rounded-xl bg-pink-soft px-3 py-2 text-[11px] font-semibold text-primary">
              این محصول {toFaDigits(discount)}٪ تخفیف دارد — به جای {formatToman(product.compareAtPrice!)} تومان
            </p>
          )}
        </div>
      </div>

      <ProductTabs
        tabs={[
          {
            id: "description",
            label: "توضیحات محصول",
            content: (
              <div className="space-y-3 text-[13px] leading-8 text-ink/85">
                <p>{product.description}</p>
                {product.materials && (
                  <p>
                    <span className="font-bold text-ink">جنس و متریال: </span>
                    {product.materials}
                  </p>
                )}
                {product.dimensions && (
                  <p>
                    <span className="font-bold text-ink">ابعاد: </span>
                    {product.dimensions}
                  </p>
                )}
              </div>
            ),
          },
          {
            id: "specs",
            label: "مشخصات",
            content: (
              <div className="overflow-hidden rounded-xl border border-line">
                <table className="w-full text-[12px]">
                  <tbody>
                    {Object.entries(specs).map(([key, value], i) => (
                      <tr key={key} className={i % 2 ? "bg-cream/50" : ""}>
                        <th className="w-1/3 px-3 py-2.5 text-right font-medium text-muted">{key}</th>
                        <td className="px-3 py-2.5 text-ink">{value}</td>
                      </tr>
                    ))}
                    <tr className="bg-cream/50">
                      <th className="px-3 py-2.5 text-right font-medium text-muted">ارسال</th>
                      <td className="px-3 py-2.5 text-ink">{product.shippingNote}</td>
                    </tr>
                    <tr>
                      <th className="px-3 py-2.5 text-right font-medium text-muted">بازگشت کالا</th>
                      <td className="px-3 py-2.5 text-ink">{product.returnPolicy}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ),
          },
          {
            id: "reviews",
            label: `نظرات (${toFaDigits(product.reviewCount)})`,
            content: (
              <ReviewsSection
                productId={product.id}
                canReview={canReview}
                reviews={reviews.map((r) => ({
                  id: r.id,
                  authorName: r.authorName,
                  rating: r.rating,
                  body: r.body,
                  createdAt: r.createdAt,
                  isSample: r.isSample,
                }))}
              />
            ),
          },
        ]}
      />

      {related.length > 0 && (
        <section className="mt-12">
          <SectionHeader title="محصولات مرتبط" subtitle={`سایر محصولات ${product.category.name}`} href={`/products?category=${product.category.slug}`} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlistIds.includes(p.id)} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed excludeId={product.id} />
      <ViewTracker
        item={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0]?.url ?? "/images/products/notebooks.jpg",
        }}
      />
    </div>
  );
}
