import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PROVINCES } from "@/lib/provinces";
import { AddressManager } from "@/components/account/AddressManager";

export const metadata: Metadata = { title: "آدرس‌های من", robots: { index: false } };

export default async function AddressesPage() {
  const user = await requireUser();
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <h1 className="text-lg font-extrabold">آدرس‌های من</h1>
      <p className="mt-1 text-xs text-muted">آدرس‌های ارسال را مدیریت کنید.</p>
      <div className="mt-4">
        <AddressManager
          provinces={Array.from(new Set(PROVINCES))}
          addresses={addresses.map((a) => ({
            id: a.id,
            fullName: a.fullName,
            phone: a.phone,
            province: a.province,
            city: a.city,
            postalCode: a.postalCode,
            address: a.address,
            isDefault: a.isDefault,
          }))}
        />
      </div>
    </div>
  );
}
