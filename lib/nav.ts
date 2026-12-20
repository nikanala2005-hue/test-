export const NAV_ITEMS = [
  { label: "خانه", href: "/" },
  { label: "محصولات", href: "/products", mega: "products" as const },
  { label: "برندها", href: "/brands", mega: "brands" as const },
  { label: "نوشت‌افزار اداری", href: "/products?category=writing" },
  { label: "لوازم مدرسه", href: "/products?category=school" },
  { label: "هنر و خلاقیت", href: "/products?category=art" },
  { label: "فروش ویژه", href: "/products?discount=1" },
  { label: "تماس با ما", href: "/contact" },
];

export const FOOTER_LINKS = {
  service: {
    title: "خدمات مشتریان",
    links: [
      { label: "راهنمای خرید", href: "/guide" },
      { label: "نحوه خرید", href: "/guide#how" },
      { label: "پیگیری سفارش", href: "/order-tracking" },
      { label: "شرایط بازگشت", href: "/returns" },
      { label: "قوانین و مقررات", href: "/terms" },
      { label: "تماس با ما", href: "/contact" },
    ],
  },
  services: {
    title: "خدمات ما",
    links: [
      { label: "ارسال سریع", href: "/shipping" },
      { label: "پرداخت امن", href: "/shipping#payment" },
      { label: "پشتیبانی ۲۴ ساعته", href: "/contact" },
      { label: "تخفیف‌های ویژه", href: "/products?discount=1" },
      { label: "باشگاه مشتریان", href: "/account" },
    ],
  },
  about: {
    title: "درباره ما",
    links: [
      { label: "درباره PaperNest", href: "/about" },
      { label: "سوالات متداول", href: "/faq" },
      { label: "وبلاگ", href: "/blog" },
      { label: "فرصت‌های شغلی", href: "/careers" },
      { label: "همکاری با ما", href: "/partnership" },
    ],
  },
};
