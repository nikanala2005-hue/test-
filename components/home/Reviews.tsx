import { Quote } from "lucide-react";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/home/SectionHeader";
import { formatFaDate } from "@/lib/format";

type ReviewCard = {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  createdAt: Date;
  isSample: boolean;
  productName: string;
  productSlug: string;
};

const AVATAR_COLORS = ["bg-pink-soft text-primary", "bg-blue-soft text-navy", "bg-turquoise-soft text-navy", "bg-yellow/40 text-navy"];

export function Reviews({ reviews }: { reviews: ReviewCard[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="container-page mt-12">
      <SectionHeader title="نظرات مشتریان ما" subtitle="تجربه واقعی خریداران PaperNest" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, 3).map((r, i) => (
          <article key={r.id} className="relative flex flex-col rounded-2xl border border-line bg-white p-5 transition hover:shadow-soft">
            <Quote size={26} className="mb-2 text-primary/15" />
            <p className="text-[13px] leading-7 text-ink/85">{r.body}</p>
            <div className="mt-4 flex items-center gap-2.5 border-t border-line pt-4">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                {r.authorName.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-bold">{r.authorName}</p>
                  <Rating value={r.rating} size={11} showValue={false} />
                </div>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  {r.productName} • {formatFaDate(r.createdAt)}
                </p>
              </div>
            </div>
            {r.isSample && (
              <span className="absolute left-4 top-4 rounded-full bg-cream px-2 py-0.5 text-[9px] text-muted">
                نمونه
              </span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
