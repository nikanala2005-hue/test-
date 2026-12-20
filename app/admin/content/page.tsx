import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  BannersManager,
  CampaignManager,
  HeroSlidesManager,
  SubscribersList,
} from "@/components/admin/ContentForms";

export const metadata: Metadata = { title: "مدیریت صفحه اصلی", robots: { index: false } };

export default async function AdminContentPage() {
  const [heroSlides, promotionalBanners, campaigns, subscribers] = await Promise.all([
    prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.promotionalBanner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.campaign.findMany({ orderBy: { endsAt: "desc" } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-base font-extrabold">مدیریت صفحه اصلی</h1>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">محصولات اسلایدر اصلی</h2>
        <HeroSlidesManager slides={heroSlides} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">بنرهای تبلیغاتی</h2>
        <BannersManager banners={promotionalBanners} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">کمپین‌های فروش</h2>
        <CampaignManager campaigns={campaigns} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="mb-3 text-sm font-bold">مشترکان خبرنامه</h2>
        <SubscribersList subscribers={subscribers} />
      </section>
    </div>
  );
}