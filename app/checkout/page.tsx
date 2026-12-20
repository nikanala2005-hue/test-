import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAppliedCoupon, getCartSummary, SHIPPING_METHODS } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CheckoutWizard } from "@/components/checkout/CheckoutWizard";
import { PROVINCES } from "@/lib/provinces";

export const metadata: Metadata = {
  title: "تسویه حساب",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const cart = await getCartSummary();
  if (cart.items.length === 0) redirect("/cart");

  const [user, coupon] = await Promise.all([getSessionUser(), getAppliedCoupon(cart.subtotal)]);
  const address = user
    ? await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { isDefault: "desc" } })
    : null;

  return (
    <div className="container-page py-5">
      <Breadcrumbs items={[{ label: "سبد خرید", href: "/cart" }, { label: "تسویه حساب" }]} />
      <h1 className="mt-3 text-xl font-extrabold sm:text-2xl">تسویه حساب</h1>
      <p className="mt-1 text-xs text-muted">اطلاعات ارسال را کامل کنید؛ سفارش شما پس از ثبت بررسی می‌شود.</p>

      <div className="mt-5">
        <CheckoutWizard
          items={cart.items}
          subtotal={cart.subtotal}
          discount={coupon?.discount ?? 0}
          couponCode={coupon?.code ?? null}
          shippingMethods={SHIPPING_METHODS.map((m) => ({ ...m }))}
          provinces={Array.from(new Set(PROVINCES))}
          prefill={{
            name: user?.name ?? address?.fullName ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? address?.phone ?? "",
          }}
        />
      </div>
    </div>
  );
}
