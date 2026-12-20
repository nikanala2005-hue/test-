import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { toFaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "برندها",
  description: "برندهای لوازم تحریر موجود در PaperNest: پاپیرنست، کوکویو، پنتل، اشتادلر، فابر کاستل و بیشتر.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "برندها" }]} />
      <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">برندها</h1>
      <p className="mt-1 text-xs text-muted">محصولات را بر اساس برند مورد اعتمادتان ببینید.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {brands.map((b) => (
          <Link
            key={b.id}
            href={`/products?brand=${b.slug}`}
            className="rounded-2xl border border-line p-4 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft"
          >
            <p className="text-[13px] font-bold text-ink">{b.name}</p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-6 text-muted">{b.description}</p>
            <p className="mt-2 text-[11px] font-semibold text-primary">{toFaDigits(b._count.products)} محصول</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
