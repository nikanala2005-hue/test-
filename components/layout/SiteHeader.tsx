import { getSessionUser } from "@/lib/auth";
import { getCartSummary, getWishlistCount } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { productCardSelect, toCard } from "@/lib/products";
import { TopBar } from "@/components/layout/TopBar";
import { StickyShell } from "@/components/layout/StickyShell";
import { HeaderBar } from "@/components/layout/HeaderBar";
import { MainNav } from "@/components/layout/MainNav";

export async function SiteHeader() {
  const [user, cart, wishlistCount, categories, brands, featured] = await Promise.all([
    getSessionUser(),
    getCartSummary(),
    getWishlistCount(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { name: true, slug: true, color: true, _count: { select: { products: { where: { isActive: true } } } } },
    }),
    prisma.brand.findMany({ orderBy: { name: "asc" }, select: { name: true, slug: true } }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      take: 3,
      orderBy: { reviewCount: "desc" },
      select: productCardSelect,
    }),
  ]);

  const categoryLinks = categories.map((c) => ({
    name: c.name,
    slug: c.slug,
    color: c.color,
    count: c._count.products,
  }));

  return (
    <header>
      <TopBar />
      <StickyShell>
        <HeaderBar
          user={user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null}
          wishlistCount={wishlistCount}
          categories={categoryLinks.map(({ name, slug }) => ({ name, slug }))}
        />
        <MainNav categories={categoryLinks} brands={brands} featured={featured.map(toCard)} />
      </StickyShell>
    </header>
  );
}
