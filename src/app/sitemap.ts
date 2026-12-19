import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://majori.ir';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/shop', '/collections', '/blog', '/about', '/contact', '/search'].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));

  try {
    const [products, posts, categories] = await Promise.all([
      prisma.product.findMany({ where: { isActive: true }, select: { slug: true, createdAt: true } }),
      prisma.blogPost.findMany({ select: { slug: true, publishedAt: true } }),
      prisma.category.findMany({ select: { slug: true } }),
    ]);

    return [
      ...staticRoutes,
      ...categories.map((c) => ({
        url: `${BASE}/shop?category=${c.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...products.map((p) => ({
        url: `${BASE}/product/${p.slug}`,
        lastModified: p.createdAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...posts.map((p) => ({
        url: `${BASE}/blog/${p.slug}`,
        lastModified: p.publishedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
