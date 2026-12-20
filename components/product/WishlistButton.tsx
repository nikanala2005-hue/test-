"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleWishlistAction } from "@/lib/actions/wishlist";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  active = false,
  className,
  withLabel = false,
}: {
  productId: string;
  active?: boolean;
  className?: string;
  withLabel?: boolean;
}) {
  const [saved, setSaved] = useState(active);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const toggle = () => {
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (res.ok) {
        setSaved(res.added);
        toast.success(res.added ? "به علاقه‌مندی‌ها اضافه شد." : "از علاقه‌مندی‌ها حذف شد.");
        router.refresh();
      } else if (res.needsLogin) {
        toast.error("برای ذخیره علاقه‌مندی‌ها وارد حساب خود شوید.");
        router.push("/login?next=/wishlist");
      } else {
        toast.error(res.error ?? "عملیات انجام نشد.");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      className={cn(
        "grid place-items-center rounded-full border border-line bg-white/95 text-muted shadow-sm backdrop-blur transition hover:border-pink hover:text-primary disabled:opacity-60",
        withLabel ? "h-11 gap-2 px-4 text-sm font-semibold sm:flex" : "h-8 w-8",
        saved && "border-pink bg-pink-soft text-primary",
        className,
      )}
    >
      <Heart size={withLabel ? 18 : 15} className={cn("transition", saved && "fill-primary animate-pop")} />
      {withLabel && <span>{saved ? "ذخیره شد" : "علاقه‌مندی"}</span>}
    </button>
  );
}
