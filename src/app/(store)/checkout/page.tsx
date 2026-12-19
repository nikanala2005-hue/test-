import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { CheckoutFlow } from '@/components/checkout/CheckoutFlow';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تکمیل خرید' };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const address = user
    ? await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { isDefault: 'desc' } })
    : null;

  return (
    <CheckoutFlow
      user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
      defaultAddress={
        address
          ? {
              province: address.province,
              city: address.city,
              postalCode: address.postalCode,
              line: address.line,
              note: '',
            }
          : null
      }
    />
  );
}
