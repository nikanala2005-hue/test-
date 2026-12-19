import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://majori.ir'),
  title: {
    default: 'MAJORI | کیف و کفش چرم دست‌دوز',
    template: '%s | MAJORI',
  },
  description:
    'ماجوری؛ خانه کیف و کفش چرم دست‌دوز ایرانی. ترکیبی از ظرافت، کیفیت و طراحی ماندگار در مجموعه محصولات چرمی.',
  keywords: ['کیف چرم', 'کفش چرم', 'کیف زنانه', 'کیف مردانه', 'چرم دست‌دوز', 'ماجوری'],
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    siteName: 'MAJORI',
    title: 'MAJORI | کیف و کفش چرم دست‌دوز',
    description: 'تجربه‌ای فراتر از زیبایی — ترکیبی از ظرافت، کیفیت و طراحی ماندگار در محصولات چرمی ماجوری.',
    images: ['/images/editorial/hero-1.jpg'],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
