export type MegaLink = { label: string; href: string };
export type MegaColumn = { title: string; links: MegaLink[] };
export type NavItem = {
  label: string;
  href: string;
  mega?: {
    columns: MegaColumn[];
    features: { image: string; title: string; subtitle: string; href: string }[];
  };
};

export const NAV: NavItem[] = [
  { label: 'صفحه اصلی', href: '/' },
  {
    label: 'فروشگاه',
    href: '/shop',
    mega: {
      columns: [
        {
          title: 'کیف',
          links: [
            { label: 'کیف زنانه', href: '/shop?category=women-bags' },
            { label: 'کیف دوشی', href: '/shop?category=shoulder-bags' },
            { label: 'کیف دستی', href: '/shop?category=handbags' },
            { label: 'کیف مردانه', href: '/shop?category=men-bags' },
            { label: 'کوله‌پشتی', href: '/shop?category=backpacks' },
          ],
        },
        {
          title: 'کفش',
          links: [
            { label: 'کفش مردانه', href: '/shop?category=men-shoes' },
            { label: 'کفش زنانه', href: '/shop?category=women-shoes' },
            { label: 'کفش رسمی', href: '/shop?category=men-shoes&sort=price-desc' },
            { label: 'کالکشن پاییز', href: '/shop?sort=newest' },
          ],
        },
        {
          title: 'اکسسوری',
          links: [
            { label: 'کیف پول', href: '/shop?category=wallets' },
            { label: 'اکسسوری چرم', href: '/shop?category=accessories' },
            { label: 'تخفیف‌دار', href: '/shop?discount=1' },
            { label: 'جدیدترین‌ها', href: '/shop?sort=newest' },
          ],
        },
      ],
      features: [
        {
          image: '/images/editorial/collection-women.jpg',
          title: 'کالکشن زنانه',
          subtitle: 'ظرافت در هر دوخت',
          href: '/shop?category=women-bags',
        },
        {
          image: '/images/editorial/collection-men.jpg',
          title: 'کالکشن مردانه',
          subtitle: 'کلاسیک و ماندگار',
          href: '/shop?category=men-shoes',
        },
      ],
    },
  },
  {
    label: 'کیف زنانه',
    href: '/shop?category=women-bags',
    mega: {
      columns: [
        {
          title: 'بر اساس فرم',
          links: [
            { label: 'کیف دوشی', href: '/shop?category=shoulder-bags' },
            { label: 'کیف دستی', href: '/shop?category=handbags' },
            { label: 'کیف کوله', href: '/shop?category=backpacks' },
          ],
        },
        {
          title: 'بر اساس رنگ',
          links: [
            { label: 'مشکی', href: '/shop?category=women-bags&color=مشکی' },
            { label: 'قهوه‌ای', href: '/shop?category=women-bags&color=قهوه‌ای' },
            { label: 'کرم', href: '/shop?category=women-bags&color=کرم' },
          ],
        },
      ],
      features: [
        {
          image: '/images/editorial/detail-3.jpg',
          title: 'کیف‌های کلاسیک',
          subtitle: 'ساخته‌شده برای سال‌ها',
          href: '/shop?category=handbags',
        },
      ],
    },
  },
  {
    label: 'کیف مردانه',
    href: '/shop?category=men-bags',
    mega: {
      columns: [
        {
          title: 'کیف مردانه',
          links: [
            { label: 'کیف اداری', href: '/shop?category=men-bags' },
            { label: 'کوله‌پشتی', href: '/shop?category=backpacks' },
            { label: 'کیف پول', href: '/shop?category=wallets' },
          ],
        },
        {
          title: 'پیشنهاد ما',
          links: [
            { label: 'پرفروش‌ترین‌ها', href: '/shop?sort=popular' },
            { label: 'تخفیف‌های ویژه', href: '/shop?discount=1' },
          ],
        },
      ],
      features: [
        {
          image: '/images/editorial/detail-4.jpg',
          title: 'چرم طبیعی',
          subtitle: 'دست‌دوز، ماندگار',
          href: '/shop?category=men-bags',
        },
      ],
    },
  },
  {
    label: 'کفش',
    href: '/shop?category=men-shoes',
    mega: {
      columns: [
        {
          title: 'مردانه',
          links: [
            { label: 'کفش رسمی', href: '/shop?category=men-shoes' },
            { label: 'لوفر', href: '/shop?category=men-shoes&sort=price-desc' },
            { label: 'بوت', href: '/shop?category=men-shoes&sort=newest' },
          ],
        },
        {
          title: 'زنانه',
          links: [
            { label: 'کفش پاشنه‌دار', href: '/shop?category=women-shoes' },
            { label: 'کفش تخت', href: '/shop?category=women-shoes&sort=price-asc' },
          ],
        },
      ],
      features: [
        {
          image: '/images/editorial/hero-2.jpg',
          title: 'کفش‌های چرمی',
          subtitle: 'راحتی و وقار',
          href: '/shop?category=men-shoes',
        },
      ],
    },
  },
  {
    label: 'کیف پول و اکسسوری',
    href: '/shop?category=wallets',
    mega: {
      columns: [
        {
          title: 'کیف پول',
          links: [
            { label: 'کیف پول مردانه', href: '/shop?category=wallets' },
            { label: 'کارت‌هلدر', href: '/shop?category=wallets' },
          ],
        },
        {
          title: 'اکسسوری',
          links: [
            { label: 'کمربند چرم', href: '/shop?category=accessories' },
            { label: 'کیف جیبی', href: '/shop?category=accessories' },
          ],
        },
      ],
      features: [
        {
          image: '/images/editorial/detail-2.jpg',
          title: 'هدیه‌های چرمی',
          subtitle: 'انتخابی ماندگار',
          href: '/shop?category=accessories',
        },
      ],
    },
  },
  { label: 'کالکشن‌ها', href: '/collections' },
  { label: 'مجله مد و استایل', href: '/blog' },
  { label: 'درباره ما', href: '/about' },
  { label: 'تماس با ما', href: '/contact' },
];

export const PROVINCES = [
  'تهران',
  'البرز',
  'اصفهان',
  'فارس',
  'خراسان رضوی',
  'آذربایجان شرقی',
  'آذربایجان غربی',
  'خوزستان',
  'گیلان',
  'مازندران',
  'یزد',
  'کرمان',
  'قم',
  'مرکزی',
  'همدان',
  'کرمانشاه',
  'گلستان',
  'سیستان و بلوچستان',
  'هرمزگان',
  'بوشهر',
  'اردبیل',
  'زنجان',
  'قزوین',
  'لرستان',
  'کردستان',
  'چهارمحال و بختیاری',
  'کهگیلویه و بویراحمد',
  'سمنان',
  'خراسان شمالی',
  'خراسان جنوبی',
  'ایلام',
];

export const SHIPPING_METHODS = [
  { id: 'standard', title: 'پست پیشتاز', description: '۳ تا ۵ روز کاری', price: 49000 },
  { id: 'express', title: 'ارسال اکسپرس', description: '۱ تا ۲ روز کاری — تهران و کرج', price: 89000 },
  { id: 'pickup', title: 'تحویل حضوری', description: 'دریافت از بوتیک MAJORI', price: 0 },
];

export const ORDER_STATUS: Record<string, { label: string; tone: string }> = {
  PENDING: { label: 'در انتظار پرداخت', tone: 'bg-amber-50 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'تأیید شده', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  PROCESSING: { label: 'در حال آماده‌سازی', tone: 'bg-sky-50 text-sky-800 border-sky-200' },
  SHIPPED: { label: 'ارسال شده', tone: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  DELIVERED: { label: 'تحویل شده', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'لغو شده', tone: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export const PAYMENT_STATUS: Record<string, string> = {
  UNPAID: 'پرداخت نشده',
  PAID: 'پرداخت شده',
  REFUNDED: 'بازگشت وجه',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'popular', label: 'محبوب‌ترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
];

export const COLOR_FILTERS = [
  { name: 'مشکی', hex: '#1B1B1B' },
  { name: 'قهوه‌ای', hex: '#4A3227' },
  { name: 'کرم', hex: '#E4D7C1' },
  { name: 'عسلی', hex: '#B4823F' },
  { name: 'نود', hex: '#D8BBA4' },
];

export const SIZE_FILTERS = ['۳۶', '۳۷', '۳۸', '۳۹', '۴۰', '۴۱', '۴۲', '۴۳', '۴۴'];

export const SOCIALS = [
  { label: 'اینستاگرام', href: 'https://instagram.com' },
  { label: 'تلگرام', href: 'https://telegram.org' },
  { label: 'واتس‌اپ', href: 'https://wa.me' },
];

export const SITE = {
  name: 'MAJORI',
  nameFa: 'ماجوری',
  phone: '۰۲۱-۸۸۷۴۵۲۱۰',
  phoneRaw: '02188745210',
  email: 'hello@majori.ir',
  address: 'تهران، خیابان ولیعصر، بالاتر از پارک‌وی، پلاک ۱۲۴',
  hours: 'شنبه تا پنجشنبه، ۱۰:۰۰ تا ۲۰:۰۰',
  instagram: 'https://instagram.com',
};
