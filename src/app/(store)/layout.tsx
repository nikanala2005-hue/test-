import { getSession } from '@/lib/auth';
import { CartProvider } from '@/components/providers/CartProvider';
import { WishlistProvider } from '@/components/providers/WishlistProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/layout/CartDrawer';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <ToastProvider>
      <CartProvider>
        <WishlistProvider authenticated={Boolean(session)}>
          <Header user={session ? { name: session.name, role: session.role } : null} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <CartDrawer />
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}
