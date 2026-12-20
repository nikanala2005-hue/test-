import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export function contentMetadata(title: string, description: string): Metadata {
  return { title, description, alternates: { canonical: undefined } };
}

export function ContentPage({
  title,
  description,
  breadcrumb,
  children,
}: {
  title: string;
  description: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: breadcrumb }]} />
      <div className="mt-4 rounded-[24px] bg-gradient-to-l from-primary-tint via-white to-cream p-6 md:p-8">
        <h1 className="text-xl font-extrabold text-ink md:text-2xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-7 text-muted">{description}</p>
      </div>
      <div className="prose-papernest mt-6 max-w-3xl space-y-5 text-[13px] leading-8 text-ink/85">{children}</div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-base font-bold text-ink">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
