export const defaultContent = {
  announcement: {
    messages: [
      { icon: 'truck', text: 'ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان' },
      { icon: 'tag', text: 'تخفیف ویژه اولین خرید با کد', badge: 'KICK10' },
      { icon: 'headset', text: 'پشتیبانی ۲۴ ساعته' },
      { icon: 'package', text: 'پیگیری سفارش', href: '/track' },
    ],
  },
  hero: {
    label: 'مجموعه محدود',
    title: 'طراحی شده برای',
    titleLine2: 'عملکرد بهتر.',
    accent: 'الهام بگیر. بدرخش.',
    description:
      'یک قدم متفاوت بردار. استایل خود را ارتقا دهید. اکنون جدیدترین مدل‌های کفش را کشف کنید.',
    primaryCta: { label: 'همین حالا خرید کنید', href: '/products' },
    secondaryCta: { label: 'مشاهده مجموعه', href: '/products?sort=newest' },
    image: '/images/hero.jpg',
    product: {
      name: 'AIR MOTION X',
      description: 'با راحتی مهندسی‌شده، برای حرکت بهتر.',
      cta: 'خرید کنید',
      href: '/product/air-motion-x',
    },
  },
  services: [
    { icon: 'truck', title: 'ارسال رایگان', description: 'برای سفارش‌های بالای ۲ میلیون تومان' },
    { icon: 'refresh', title: 'بازگشت آسان', description: 'تا ۳۰ روز پس از خرید' },
    { icon: 'shield', title: 'پرداخت امن', description: 'با درگاه پرداخت مطمئن' },
    { icon: 'headset', title: 'پشتیبانی مشتریان', description: 'همیشه در کنار شما' },
  ],
  categories: { title: 'خرید بر اساس دسته‌بندی', href: '/products' },
  bestsellers: { title: 'پرفروش‌ترین‌ها', href: '/products?sort=popular' },
  promos: {
    limited: {
      title: 'گرمای اصیل،',
      accent: 'واقعی است.',
      description: 'سبک‌های خاص و محدود، استایل جاودانه. فرصت را از دست ندهید.',
      cta: 'خرید کفش‌های محدود',
      href: '/products?sale=1',
      image: '/images/promo-limited.jpg',
    },
    club: {
      title: 'جوایز ویژه دریافت کنید.',
      description:
        'به باشگاه طرفداران استراید بپیوندید و از دسترسی زودهنگام، تخفیف‌های انحصاری و پیشنهادهای ویژه بهره‌مند شوید.',
      cta: 'همین حالا عضو شوید',
      href: '/register',
      image: '/images/promo-box.svg',
    },
  },
  newsletter: {
    title: 'در خبرنامه ما عضو شوید',
    description: 'از جدیدترین‌ها، تخفیف‌ها و پیشنهادهای ویژه مطلع شوید.',
    placeholder: 'آدرس ایمیل خود را وارد کنید',
    button: 'عضویت',
  },
  footer: {
    description: 'کتانی‌های ممتاز، استایل بی‌نظیر. برای هر قدم، یک انتخاب متفاوت.',
    copyright: '© ۲۰۲۶ STRIDE SNEAKERS. تمامی حقوق محفوظ است.',
  },
};
