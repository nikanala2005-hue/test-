"use client";

import { useTransition } from "react";
import { ShoppingBag, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addToCartAction } from "@/lib/actions/cart";
import { useCart } from "@/components/cart/CartProvider";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  productId,
  variant = null,
  quantity = 1,
  disabled,
  iconOnly,
  label = "افزودن به سبد",
  className,
}: {
  productId: string;
  variant?: string | null;
  quantity?: number;
  disabled?: boolean;
  iconOnly?: boolean;
  label?: string;
  className?: string;
}) {
  const { setCart, setOpen } = useCart();
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    startTransition(async () => {
      const res = await addToCartAction({ productId, variant, quantity });
      if (res.ok) {
        setCart(res.cart);
        setOpen(true);
        toast.success("محصول به سبد خرید اضافه شد.");
      } else {
        toast.error(res.error);
      }
    });
  };

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || pending}
        aria-label={label}
        title={disabled ? "ناموجود" : label}
        className={cn(
          "grid h-9 w-9 place-items-center rounded-full bg-primary text-white transition hover:bg-primary-soft active:scale-95 disabled:bg-line disabled:text-muted",
          className,
        )}
      >
        {pending ? <Loader2 size={16} className="animate-spin" /> : <ShoppingBag size={16} />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || pending}
      className={cn("btn-primary px-5 py-3 text-sm", className)}
    >
      {pending ? <Loader2 size={17} className="animate-spin" /> : <ShoppingBag size={17} />}
      {disabled ? "ناموجود" : label}
    </button>
  );
}
