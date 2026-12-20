"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { Rating } from "@/components/ui/Rating";
import { addReviewAction } from "@/lib/actions/reviews";
import { formatFaDate } from "@/lib/format";
import { toFaDigits } from "@/lib/format";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  createdAt: Date;
  isSample: boolean;
};

export function ReviewsSection({
  productId,
  reviews,
  canReview,
}: {
  productId: string;
  reviews: Review[];
  canReview: boolean;
}) {
  const [state, formAction, pending] = useActionState(addReviewAction, null);
  const [stars, setStars] = useState(5);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        {reviews.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
            هنوز نظری برای این محصول ثبت نشده است.
          </p>
        )}
        {reviews.map((r) => (
          <article key={r.id} className="rounded-2xl border border-line p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-tint text-xs font-bold text-primary">
                  {r.authorName.slice(0, 1)}
                </span>
                <div>
                  <p className="text-[13px] font-bold">{r.authorName}</p>
                  <p className="text-[10px] text-muted">{formatFaDate(r.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {r.isSample && <span className="chip bg-cream text-[9px] text-muted">نمونه</span>}
                <Rating value={r.rating} size={12} showValue={false} />
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-7 text-ink/85">{r.body}</p>
          </article>
        ))}
      </div>

      <div className="rounded-2xl border border-line p-4">
        <p className="mb-1 text-sm font-bold">نظر خود را بنویسید</p>
        {canReview ? (
          <form action={formAction} className="space-y-3">
            <input type="hidden" name="productId" value={productId} />
            <input type="hidden" name="rating" value={stars} />
            <div className="flex items-center gap-1" role="radiogroup" aria-label="امتیاز شما">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setStars(i)}
                  aria-label={`${toFaDigits(i)} ستاره`}
                  aria-checked={stars === i}
                  role="radio"
                  className="p-0.5"
                >
                  <Star size={20} className={i <= stars ? "fill-yellow text-yellow" : "fill-line text-line"} strokeWidth={0} />
                </button>
              ))}
            </div>
            <textarea
              name="body"
              required
              minLength={10}
              rows={4}
              placeholder="تجربه خود از این محصول را بنویسید…"
              className="input resize-none text-[13px]"
            />
            <button type="submit" disabled={pending} className="btn-primary w-full py-2.5 text-xs">
              {pending ? "در حال ثبت…" : "ثبت نظر"}
            </button>
            {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
            {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
          </form>
        ) : (
          <div className="mt-2 space-y-2">
            <p className="text-[12px] leading-6 text-muted">برای ثبت نظر باید وارد حساب کاربری خود شوید.</p>
            <Link href="/login" className="btn-outline w-full py-2 text-xs">
              ورود به حساب
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
