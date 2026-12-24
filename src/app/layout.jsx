import './globals.css';
import { CartProvider } from '@/lib/cart';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { query } from '@/lib/db';

export const metadata = {
  title: 'حالاچین | فروشگاه اینترنتی کیف و کفش',
  description: 'خرید آنلاین انواع کفش، کتانی، بوت و کیف چرم با ارسال سریع و تضمین اصالت کالا.',
};

export default async function RootLayout({ children }) {
  let categories = [];
  try {
    const { rows } = await query('SELECT slug, name FROM categories ORDER BY sort ASC');
    categories = rows;
  } catch {
    categories = [];
  }

  return (
    <html lang="fa" dir="rtl">
      <body>
        <CartProvider>
          <Header categories={categories} />
          <main className="min-h-[55vh]">{children}</main>
          <Footer categories={categories} />
        </CartProvider>
      </body>
    </html>
  );
}
