import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { getCartSummary } from "@/lib/cart";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PaperNest | کاغذ و لوازم تحریر",
    template: "%s | PaperNest",
  },
  description:
    "فروشگاه آنلاین PaperNest؛ خرید دفتر، خودکار، لوازم هنری، لوازم مدرسه و اداری با ارسال سریع به سراسر کشور و پرداخت امن.",
  keywords: ["لوازم تحریر", "دفتر", "خودکار", "لوازم هنری", "لوازم مدرسه", "PaperNest", "کاغذ"],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "PaperNest",
    title: "PaperNest | کاغذ و لوازم تحریر",
    description: "لوازم تحریر کوچک، ایده‌های بزرگ! خرید آنلاین لوازم تحریر با ارسال سریع.",
  },
  icons: { icon: "/favicon.svg" },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cart = await getCartSummary();

  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          رفتن به محتوای اصلی
        </a>
        <CartProvider initialCart={cart}>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
        <Toaster
          position="top-center"
          dir="rtl"
          toastOptions={{ style: { fontFamily: "Vazirmatn, sans-serif", fontSize: "13px" } }}
        />
      </body>
    </html>
  );
}
