export const navLinks = [
  { label: 'خانه', to: '/', match: (pathname, search) => pathname === '/' },
  {
    label: 'زنانه',
    to: '/products?category=women',
    mega: 'women',
    match: (pathname, search) => pathname === '/products' && search.includes('category=women'),
  },
  {
    label: 'مردانه',
    to: '/products?category=men',
    mega: 'men',
    match: (pathname, search) => pathname === '/products' && search.includes('category=men'),
  },
  {
    label: 'کودکانه',
    to: '/products?category=kids',
    mega: 'kids',
    match: (pathname, search) => pathname === '/products' && search.includes('category=kids'),
  },
  { label: 'برندها', to: '/brands', mega: 'brands', match: (pathname) => pathname.startsWith('/brands') },
  {
    label: 'جدیدترین‌ها',
    to: '/products?sort=newest',
    match: (pathname, search) => pathname === '/products' && search.includes('sort=newest'),
  },
  {
    label: 'فروش ویژه',
    to: '/products?sale=1',
    sale: true,
    match: (pathname, search) => pathname === '/products' && search.includes('sale=1'),
  },
];

export const footerColumns = [
  {
    title: 'فروشگاه',
    links: [
      { label: 'جدیدترین‌ها', to: '/products?sort=newest' },
      { label: 'مردانه', to: '/products?category=men' },
      { label: 'زنانه', to: '/products?category=women' },
      { label: 'کودکانه', to: '/products?category=kids' },
      { label: 'برندها', to: '/brands' },
      { label: 'فروش ویژه', to: '/products?sale=1' },
    ],
  },
  {
    title: 'راهنما',
    links: [
      { label: 'پرسش‌های متداول', to: '/faq' },
      { label: 'ارسال و تحویل', to: '/faq#shipping' },
      { label: 'شرایط و ضوابط', to: '/terms' },
      { label: 'بازگشت کالا', to: '/faq#returns' },
      { label: 'پیگیری سفارش', to: '/track' },
    ],
  },
  {
    title: 'شرکت',
    links: [
      { label: 'درباره ما', to: '/about' },
      { label: 'تماس با ما', to: '/contact' },
      { label: 'همکاری با ما', to: '/contact#partners' },
      { label: 'حریم خصوصی', to: '/privacy' },
      { label: 'قوانین و مقررات', to: '/terms' },
    ],
  },
];

export const megaContent = {
  women: {
    title: 'زنانه',
    categories: [
      { label: 'همه محصولات زنانه', to: '/products?category=women' },
      { label: 'کتانی روزمره', to: '/products?category=women&brand=nike' },
      { label: 'کتانی دویدن', to: '/products?category=women&brand=new-balance' },
      { label: 'جدیدترین‌ها', to: '/products?category=women&sort=newest' },
      { label: 'تخفیف‌دار', to: '/products?category=women&sale=1' },
    ],
  },
  men: {
    title: 'مردانه',
    categories: [
      { label: 'همه محصولات مردانه', to: '/products?category=men' },
      { label: 'کتانی بسکتبال', to: '/products?category=men&brand=jordan' },
      { label: 'کتانی دویدن', to: '/products?category=men&brand=adidas' },
      { label: 'جدیدترین‌ها', to: '/products?category=men&sort=newest' },
      { label: 'تخفیف‌دار', to: '/products?category=men&sale=1' },
    ],
  },
  kids: {
    title: 'کودکانه',
    categories: [
      { label: 'همه محصولات کودکانه', to: '/products?category=kids' },
      { label: 'کتانی مدرسه', to: '/products?category=kids&brand=nike' },
      { label: 'کتانی ورزشی', to: '/products?category=kids&brand=converse' },
      { label: 'جدیدترین‌ها', to: '/products?category=kids&sort=newest' },
      { label: 'تخفیف‌دار', to: '/products?category=kids&sale=1' },
    ],
  },
  brands: {
    title: 'برندها',
    categories: [
      { label: 'همه برندها', to: '/brands' },
      { label: 'Nike', to: '/products?brand=nike' },
      { label: 'Adidas', to: '/products?brand=adidas' },
      { label: 'New Balance', to: '/products?brand=new-balance' },
      { label: 'Jordan', to: '/products?brand=jordan' },
      { label: 'Converse', to: '/products?brand=converse' },
    ],
  },
};
