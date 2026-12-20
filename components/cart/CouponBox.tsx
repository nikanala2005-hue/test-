"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BadgePercent, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { applyCouponAction, removeCouponAction } from "@/lib/actions/checkout";

export function CouponBox({
  subtotal,
  applied,
}: {
  subtotal: number;
  applied: { code: string; discount: number } | null;
}) {
  const [code, setCode] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const apply = () => {
    if (!code.trim()) return;
    startTransition(async () => {
      const res = await applyCouponAction(code, subtotal);
      if (res.ok) {
        toast.success("کد تخفیف اعمال شد.");
        setCode("");
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  };

  if (applied) {
    return (
      <div className="flex items-center justify-between rounded-xl bg-turquoise-soft/60 px-3 py-2 text-[12px]">
        <span className="flex items-center gap-1.5 font-semibold text-navy">
          <BadgePercent size={14} /> کد {applied.code} اعمال شد
        </span>
        <button
          onClick={() =>
            startTransition(async () => {
              await removeCouponAction();
              toast.success("کد تخفیف حذف شد.");
              router.refresh();
            })
          }
          aria-label="حذف کد تخفیف"
          className="rounded-full p-1 text-navy/70 hover:bg-white"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="کد تخفیف دارید؟"
        className="input h-10 text-xs"
        aria-label="کد تخفیف"
      />
      <button onClick={apply} disabled={pending} className="btn-outline h-10 shrink-0 px-4 text-xs">
        {pending ? <Loader2 size={14} className="animate-spin" /> : "اعمال"}
      </button>
    </div>
  );
}
