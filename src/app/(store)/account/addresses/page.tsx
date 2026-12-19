import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AccountShell } from '@/components/account/AccountShell';
import { AddressManager } from '@/components/account/AddressManager';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'آدرس‌های من' };

export default async function AddressesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login?next=/account/addresses');

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  return (
    <AccountShell title="آدرس‌های من" active="/account/addresses" userName={user.name}>
      <AddressManager addresses={addresses} />
    </AccountShell>
  );
}
