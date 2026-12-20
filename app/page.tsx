import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getWishlistIds } from "@/lib/cart";
import { productCardSelect, toCard } from "@/lib/products";
import { HeroSlider } from "@/components/home/HeroSlider";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { PromoBanners } from "@/components/home/PromoBanners";
import { SectionHeader } from "@/components/home/SectionHeader";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { SeasonalCollections } from "@/components/home/SeasonalCollections";
import { SpecialOffers } from "@/components/home/SpecialOffers";
import { Reviews } from "@/components/home/Reviews";
import { Newsletter } from "@/components/home/Newsletter";

export const metadata: Metadata = {
  title: "PaperNest | فروشگاه آنلاین کاغذ و لوازم تحریر",
  description:
    "خرید آنلاین دفتر، خودکار، لوازم هنری، لوازم مدرسه و اداری از فروشگاه PaperNest؛ ارسال سریع به سراسر کشور، پرداخت امن و بازگشت آسان کالا.",
  alternates: { canonical: "/" },
};

const COLLECTION_TITLES: Record<string, { title: string; subtitle: string }> = {
  school: { title: "بازگشت به مدرسه", subtitle: "کوله، جامدادی و ست‌های مدرسه" },
  art: { title: "لوازم هنری و طراحی", subtitle: "آبرنگ، قلم‌مو و مدادرنگی" },
  gift: { title: "هدیه‌های خلاقانه", subtitle: "پک‌های هدیه و لوازم فانتزی" },
  planner: { title: "پلنر و برنامه‌ریزی", subtitle: "سال منظم و ایده‌آل" },
  notebook: { title: "دفترهای دوست‌داشتنی", subtitle: "کاغذ باکیفیت برای هر ایده" },
  educational: { title: "آموزش خلاق", subtitle: "فلش‌کارت و بازی‌های آموزشی" },
};

export default async function HomePage() {
  const [slides, categories, banners, newArrivals, bestSellers, offers, campaign, reviews, wishlistIds] =
    await Promise.all([
      prisma.heroSlide.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: { where: { isActive: true } } } } },
      }),
      prisma.promotionalBanner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: productCardSelect,
      }),
      prisma.product.findMany({
        where: { isActive: true, isBestSeller: true },
        orderBy: { reviewCount: "desc" },
        take: 10,
        select: productCardSelect,
      }),
      prisma.product.findMany({
        where: { isActive: true, compareAtPrice: { not: null } },
        orderBy: { reviewCount: "desc" },
        take: 4,
        select: productCardSelect,
      }),
      prisma.campaign.findFirst({
        where: { isActive: true, endsAt: { gt: new Date() } },
        orderBy: { endsAt: "asc" },
      }),
      prisma.review.findMany({
        where: { isApproved: true },
        orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
        take: 3,
        include: { product: { select: { name: true, slug: true } } },
      }),
      getWishlistIds(),
    ]);

  const collections = categories
    .filter((c) => COLLECTION_TITLES[c.slug])
    .map((c) => ({
      id: c.id,
      title: COLLECTION_TITLES[c.slug].title,
      subtitle: COLLECTION_TITLES[c.slug].subtitle,
      href: `/products?category=${c.slug}`,
      image: c.image || "/images/products/notebooks.jpg",
    }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "PaperNest | کاغذ و لوازم تحریر",
    description: "فروشگاه آنلاین لوازم تحریر، لوازم هنری، مدرسه و اداری",
    address: { "@type": "PostalAddress", addressCountry: "IR", addressLocality: "تهران" },
    telephone: "+982191001234",
    priceRange: "$$",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <HeroSlider
        slides={slides.map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: s.subtitle,
          badge: s.badge,
          ctaLabel: s.ctaLabel,
          ctaHref: s.ctaHref,
          image: s.image,
          theme: s.theme,
        }))}
      />

      <TrustStrip />

      <CategoryCarousel
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image,
          color: c.color,
          count: c._count.products,
        }))}
      />

      <PromoBanners banners={banners} />

      <section className="container-page mt-12">
        <SectionHeader title="جدیدترین محصولات" subtitle="تازه‌ترین محصولاتی که به PaperNest اضافه شده‌اند" href="/products?sort=newest" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={toCard(p)} wishlisted={wishlistIds.includes(p.id)} />
          ))}
        </div>
      </section>

      <section className="container-page mt-12">
        <SectionHeader title="پرفروش‌ترین‌ها" subtitle="انتخاب مشتریان PaperNest در این فصل" href="/products?sort=bestseller" />
        <ProductCarousel products={bestSellers.map(toCard)} wishlistIds={wishlistIds} />
      </section>

      <SeasonalCollections collections={collections} />

      <SpecialOffers
        products={offers.map(toCard)}
        wishlistIds={wishlistIds}
        campaign={campaign ? { title: campaign.title, description: campaign.description, endsAt: campaign.endsAt } : null}
      />

      <Reviews
        reviews={reviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          body: r.body,
          createdAt: r.createdAt,
          isSample: r.isSample,
          productName: r.product.name,
          productSlug: r.product.slug,
        }))}
      />

      <Newsletter />
    </>
  );
}
