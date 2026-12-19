import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: 'women-bags', name: 'کیف زنانه', nameEn: 'Women Bags', group: 'bags', image: '/images/products/bag-05.jpg', sortOrder: 1 },
  { slug: 'shoulder-bags', name: 'کیف دوشی', nameEn: 'Shoulder Bags', group: 'bags', image: '/images/products/bag-02.jpg', sortOrder: 2 },
  { slug: 'handbags', name: 'کیف دستی', nameEn: 'Handbags', group: 'bags', image: '/images/products/bag-01.jpg', sortOrder: 3 },
  { slug: 'men-shoes', name: 'کفش مردانه', nameEn: 'Men Shoes', group: 'shoes', image: '/images/products/shoe-01.jpg', sortOrder: 4 },
  { slug: 'women-shoes', name: 'کفش زنانه', nameEn: 'Women Shoes', group: 'shoes', image: '/images/products/shoe-05.jpg', sortOrder: 5 },
  { slug: 'backpacks', name: 'کوله‌پشتی', nameEn: 'Backpacks', group: 'bags', image: '/images/products/bag-09.jpg', sortOrder: 6 },
  { slug: 'wallets', name: 'کیف پول', nameEn: 'Wallets', group: 'accessories', image: '/images/products/wallet-01.jpg', sortOrder: 7 },
  { slug: 'accessories', name: 'اکسسوری', nameEn: 'Accessories', group: 'accessories', image: '/images/products/acc-01.jpg', sortOrder: 8 },
  { slug: 'men-bags', name: 'کیف مردانه', nameEn: 'Men Bags', group: 'bags', image: '/images/products/bag-10.jpg', sortOrder: 9 },
];

const BAG_COLORS = [
  { color: 'عسلی', colorHex: '#B4823F' },
  { color: 'مشکی', colorHex: '#1B1B1B' },
  { color: 'قهوه‌ای', colorHex: '#4A3227' },
];

const PRODUCTS = [
  {
    slug: 'tan-top-handle-bag',
    name: 'کیف دستی چرم تان',
    nameEn: 'Tan Top-Handle Bag',
    category: 'handbags',
    price: 6850000,
    compareAtPrice: 7900000,
    image: 'bag-01',
    gallery: ['detail-3', 'collection-women'],
    material: 'چرم طبیعی گاوی، آستر پارچه‌ای',
    dimensions: '۲۸ × ۲۰ × ۱۲ سانتی‌متر',
    short: 'کیف دستی ساختاریافته با قفل طلایی و دسته‌های دوبل؛ همراه روزهای رسمی و شهری.',
    description:
      'کیف دستی تان ماجوری از چرم طبیعی گاوی با پرداخت مات ساخته شده است. بدنه ساختاریافته، دو جیب داخلی و یک جیب زیپ‌دار، فضای کافی برای وسایل ضروری روزانه را فراهم می‌کند. قفل برنجی با روکش طلایی و دوخت‌های تقویت‌شده، ماندگاری این کیف را تضمین می‌کنند.',
    colors: BAG_COLORS,
    bestseller: true,
    featured: true,
    sold: 148,
    rating: 4.8,
    reviews: 42,
  },
  {
    slug: 'black-quilted-shoulder-bag',
    name: 'کیف دوشی کوییلت مشکی',
    nameEn: 'Black Quilted Shoulder Bag',
    category: 'shoulder-bags',
    price: 5450000,
    compareAtPrice: 6900000,
    image: 'bag-02',
    gallery: ['detail-3'],
    material: 'چرم گوسفندی نرم با دوخت لوزی',
    dimensions: '۲۴ × ۱۶ × ۸ سانتی‌متر',
    short: 'کیف دوشی نرم با بند زنجیری؛ سبک، شیک و مناسب مهمانی‌های شب.',
    description:
      'دوخت لوزی و چرم گوسفندی نرم، این کیف دوشی را به یکی از محبوب‌ترین طرح‌های ماجوری تبدیل کرده است. بند زنجیری قابل تنظیم و آستر مخملی، حس لوکس بودن را در هر جزئیات منتقل می‌کند.',
    colors: [
      { color: 'مشکی', colorHex: '#1B1B1B' },
      { color: 'کرم', colorHex: '#E4D7C1' },
    ],
    bestseller: true,
    featured: true,
    sold: 203,
    rating: 4.7,
    reviews: 61,
  },
  {
    slug: 'brown-leather-bucket-bag',
    name: 'کیف سطلی چرم قهوه‌ای',
    nameEn: 'Brown Leather Bucket Bag',
    category: 'women-bags',
    price: 7200000,
    compareAtPrice: null,
    image: 'bag-03',
    gallery: ['story'],
    material: 'چرم طبیعی دانه‌دار',
    dimensions: '۲۶ × ۲۴ × ۱۴ سانتی‌متر',
    short: 'کیف سطلی جادار با بند کشی چرمی؛ ترکیب سادگی و ظرفیت بالا.',
    description:
      'فرم سطلی این کیف، فضای داخلی سخاوتمندانه‌ای برای وسایل روزمره ایجاد می‌کند. بند کشی چرمی و آستر کتان طبیعی، آن را به انتخابی مناسب برای استفاده روزانه تبدیل کرده است.',
    colors: BAG_COLORS,
    bestseller: false,
    featured: true,
    sold: 74,
    rating: 4.6,
    reviews: 28,
  },
  {
    slug: 'cream-mini-crossbody',
    name: 'کیف کراس‌بادی مینی کرم',
    nameEn: 'Cream Mini Crossbody',
    category: 'shoulder-bags',
    price: 3950000,
    compareAtPrice: 4600000,
    image: 'bag-04',
    gallery: ['detail-2'],
    material: 'چرم طبیعی صاف',
    dimensions: '۱۹ × ۱۳ × ۶ سانتی‌متر',
    short: 'کیف مینی با قفل برنجی؛ سبک و کاربردی برای سفرهای کوتاه.',
    description:
      'اندازه کوچک، کاربری بزرگ. این کراس‌بادی مینی با بند قابل تنظیم و قفل برنجی، همراهی سبک برای روزهای شلوغ شهری است. سه جیب کارت داخلی، نظم وسایل شما را حفظ می‌کند.',
    colors: [
      { color: 'کرم', colorHex: '#E4D7C1' },
      { color: 'نود', colorHex: '#D8BBA4' },
    ],
    bestseller: false,
    featured: true,
    isNew: true,
    sold: 39,
    rating: 4.5,
    reviews: 17,
  },
  {
    slug: 'camel-leather-tote',
    name: 'کیف توت چرم شتری',
    nameEn: 'Camel Leather Tote',
    category: 'women-bags',
    price: 8900000,
    compareAtPrice: null,
    image: 'bag-05',
    gallery: ['collection-women', 'detail-3'],
    material: 'چرم طبیعی ضخیم گیاهی',
    dimensions: '۳۴ × ۳۰ × ۱۵ سانتی‌متر',
    short: 'توت جادار با دسته‌های بلند؛ همراه هر روز شما از دفتر تا خرید.',
    description:
      'کیف توت شتری ماجوری با چرم گیاهی ضخیم ساخته شده و با گذر زمان پتینه‌ای طبیعی پیدا می‌کند. فضای داخلی بزرگ، جیب لپ‌تاپ و بند دوشی قابل جداشدن، آن را به یک کیف همه‌کاره تبدیل کرده است.',
    colors: [
      { color: 'عسلی', colorHex: '#B4823F' },
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
    ],
    bestseller: true,
    featured: true,
    sold: 176,
    rating: 4.9,
    reviews: 53,
  },
  {
    slug: 'black-hobo-bag',
    name: 'کیف هوبو مشکی',
    nameEn: 'Black Hobo Bag',
    category: 'shoulder-bags',
    price: 6100000,
    compareAtPrice: 7400000,
    image: 'bag-06',
    gallery: ['detail-2'],
    material: 'چرم گاوی نرم‌شده',
    dimensions: '۳۰ × ۲۲ × ۱۰ سانتی‌متر',
    short: 'فرم نرم و رها با بند پهن؛ راحتی تمام‌روز روی شانه.',
    description:
      'هوبو مشکی با چرم نرم‌شده و بند پهن، وزن را به‌خوبی روی شانه پخش می‌کند. فرم رها و بدون ساختار، آن را مناسب استایل‌های روزمره و غیررسمی می‌کند.',
    colors: [
      { color: 'مشکی', colorHex: '#1B1B1B' },
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
    ],
    bestseller: false,
    featured: true,
    sold: 91,
    rating: 4.4,
    reviews: 24,
  },
  {
    slug: 'cream-shoulder-bag',
    name: 'کیف دوشی کرم',
    nameEn: 'Cream Shoulder Bag',
    category: 'women-bags',
    price: 4850000,
    compareAtPrice: null,
    image: 'bag-07',
    gallery: ['detail-3'],
    material: 'چرم طبیعی مات',
    dimensions: '۲۳ × ۱۷ × ۸ سانتی‌متر',
    short: 'کیف دوشی مینیمال با بند کوتاه؛ مناسب استایل‌های کژوال شیک.',
    description:
      'طراحی مینیمال و خطوط ساده، این کیف را به یک قطعه بی‌زمان تبدیل کرده است. بند کوتاه و قفل مغناطیسی، استفاده روزمره را ساده می‌کند.',
    colors: [
      { color: 'کرم', colorHex: '#E4D7C1' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    bestseller: false,
    featured: true,
    isNew: true,
    sold: 44,
    rating: 4.5,
    reviews: 12,
  },
  {
    slug: 'cognac-saddle-bag',
    name: 'کیف سادل عسلی',
    nameEn: 'Cognac Saddle Bag',
    category: 'shoulder-bags',
    price: 5900000,
    compareAtPrice: 6800000,
    image: 'bag-08',
    gallery: ['detail-1'],
    material: 'چرم طبیعی با رنگ‌دانه دستی',
    dimensions: '۲۵ × ۲۰ × ۹ سانتی‌متر',
    short: 'کیف سادل با فرم ارگانیک و بند قابل تنظیم؛ الهام‌گرفته از زین اسب.',
    description:
      'فرم سادل این کیف از زین‌های سنتی الهام گرفته شده است. رنگ‌دانه دستی و لبه‌های پرداخت‌شده، ظاهری گرم و اصیل به آن بخشیده‌اند.',
    colors: [
      { color: 'عسلی', colorHex: '#B4823F' },
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
    ],
    bestseller: true,
    featured: true,
    sold: 112,
    rating: 4.7,
    reviews: 33,
  },
  {
    slug: 'brown-leather-derby',
    name: 'کفش دربی چرم قهوه‌ای',
    nameEn: 'Brown Leather Derby',
    category: 'men-shoes',
    price: 7450000,
    compareAtPrice: 8200000,
    image: 'shoe-01',
    gallery: ['detail-4', 'collection-men'],
    material: 'چرم طبیعی گاوی، زیره چرمی',
    dimensions: 'سایز ۳۹ تا ۴۴',
    short: 'دربی کلاسیک با زیره چرمی دوخته‌شده؛ همراه رسمی و روزمره مردانه.',
    description:
      'دربی چرم قهوه‌ای ماجوری با تکنیک گودیر دوخته می‌شود؛ زیره چرمی دوخته‌شده به رویه، عمر کفش را چند برابر می‌کند و قابلیت تعمیر دارد. مناسب محیط اداری و مهمانی‌های رسمی.',
    colors: [
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    sizes: ['۳۹', '۴۰', '۴۱', '۴۲', '۴۳', '۴۴'],
    bestseller: true,
    featured: true,
    sold: 167,
    rating: 4.8,
    reviews: 48,
  },
  {
    slug: 'black-leather-oxford',
    name: 'کفش آکسفورد مشکی',
    nameEn: 'Black Leather Oxford',
    category: 'men-shoes',
    price: 8100000,
    compareAtPrice: null,
    image: 'shoe-02',
    gallery: ['detail-4'],
    material: 'چرم طبیعی پولیش‌شده',
    dimensions: 'سایز ۳۹ تا ۴۴',
    short: 'آکسفورد رسمی با بند بسته؛ انتخاب اول مجالس و قرارهای کاری.',
    description:
      'آکسفورد مشکی با چرم پولیش‌شده و فرم باریک، رسمی‌ترین گزینه کمد لباس مردانه است. آستر چرمی طبیعی، تعریق را کاهش می‌دهد و راحتی طولانی‌مدت را تضمین می‌کند.',
    colors: [{ color: 'مشکی', colorHex: '#1B1B1B' }],
    sizes: ['۴۰', '۴۱', '۴۲', '۴۳', '۴۴'],
    bestseller: false,
    featured: true,
    sold: 63,
    rating: 4.6,
    reviews: 19,
  },
  {
    slug: 'tan-suede-loafer',
    name: 'لوفر جیر تان',
    nameEn: 'Tan Suede Loafer',
    category: 'men-shoes',
    price: 5750000,
    compareAtPrice: 6500000,
    image: 'shoe-03',
    gallery: ['detail-5'],
    material: 'جیر طبیعی، زیره چرمی',
    dimensions: 'سایز ۳۹ تا ۴۴',
    short: 'لوفر بدون بند با جیر نرم؛ راحتی بی‌واسطه برای روزهای بلند.',
    description:
      'لوفر جیر تان با فرم بدون بند و زیره چرمی سبک، انتخابی راحت برای استفاده روزمره است. جیر طبیعی با برس مخصوص به‌راحتی تمیز می‌شود.',
    colors: [
      { color: 'عسلی', colorHex: '#B4823F' },
      { color: 'نود', colorHex: '#D8BBA4' },
    ],
    sizes: ['۴۰', '۴۱', '۴۲', '۴۳'],
    bestseller: false,
    featured: true,
    isNew: true,
    sold: 52,
    rating: 4.5,
    reviews: 15,
  },
  {
    slug: 'dark-chelsea-boot',
    name: 'بوت چلسی قهوه‌ای تیره',
    nameEn: 'Dark Chelsea Boot',
    category: 'men-shoes',
    price: 9300000,
    compareAtPrice: null,
    image: 'shoe-04',
    gallery: ['collection-men'],
    material: 'چرم طبیعی ضخیم، کش کناری',
    dimensions: 'سایز ۴۰ تا ۴۴',
    short: 'بوت چلسی با کش کناری؛ فرمی مدرن برای فصل سرد.',
    description:
      'بوت چلسی ماجوری با چرم ضخیم و کش کناری مرغوب ساخته شده است. زیره لاستیکی ضدآب، آن را برای روزهای بارانی پاییز و زمستان مناسب می‌کند.',
    colors: [
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    sizes: ['۴۰', '۴۱', '۴۲', '۴۳', '۴۴'],
    bestseller: true,
    featured: true,
    sold: 88,
    rating: 4.7,
    reviews: 26,
  },
  {
    slug: 'nude-heel-shoes',
    name: 'کفش پاشنه‌دار نود',
    nameEn: 'Nude Heel Shoes',
    category: 'women-shoes',
    price: 6400000,
    compareAtPrice: 7200000,
    image: 'shoe-05',
    gallery: ['collection-women'],
    material: 'چرم طبیعی نرم، پاشنه ۶ سانتی',
    dimensions: 'سایز ۳۶ تا ۴۰',
    short: 'کفش پاشنه‌دار نود با فرم نوک‌تیز؛ کشیده‌کننده قد و هماهنگ با هر استایل.',
    description:
      'پاشنه ۶ سانتی‌متری و فرم نوک‌تیز، این کفش را به یک قطعه کلاسیک تبدیل کرده است. کفی چرمی طبی و پد داخلی، راحتی را در ساعات طولانی حفظ می‌کند.',
    colors: [
      { color: 'نود', colorHex: '#D8BBA4' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    sizes: ['۳۶', '۳۷', '۳۸', '۳۹', '۴۰'],
    bestseller: false,
    featured: true,
    sold: 71,
    rating: 4.4,
    reviews: 21,
  },
  {
    slug: 'cream-ballet-flats',
    name: 'بالرین چرم کرم',
    nameEn: 'Cream Ballet Flats',
    category: 'women-shoes',
    price: 4200000,
    compareAtPrice: null,
    image: 'shoe-06',
    gallery: ['story'],
    material: 'چرم طبیعی نرم',
    dimensions: 'سایز ۳۶ تا ۴۰',
    short: 'کفش تخت بالرین با کفی نرم؛ راحتی تمام‌روز با ظاهری مینیمال.',
    description:
      'بالرین کرم ماجوری با چرم نرم و کفی طبی، همراهی بی‌دردسر برای روزهای کاری و پیاده‌روی‌های طولانی است. طراحی ساده آن با هر استایلی هماهنگ می‌شود.',
    colors: [
      { color: 'کرم', colorHex: '#E4D7C1' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    sizes: ['۳۶', '۳۷', '۳۸', '۳۹'],
    bestseller: false,
    featured: true,
    isNew: true,
    sold: 58,
    rating: 4.6,
    reviews: 14,
  },
  {
    slug: 'brown-bifold-wallet',
    name: 'کیف پول جیبی قهوه‌ای',
    nameEn: 'Brown Bifold Wallet',
    category: 'wallets',
    price: 1850000,
    compareAtPrice: 2200000,
    image: 'wallet-01',
    gallery: ['detail-2'],
    material: 'چرم طبیعی گاوی',
    dimensions: '۱۱ × ۹ سانتی‌متر',
    short: 'کیف پول دوتایی با ۸ جیب کارت و محفظه اسکناس؛ جیبی و سبک.',
    description:
      'کیف پول دوتایی ماجوری از یک تکه چرم طبیعی ساخته شده و با دوخت دستی لبه‌ها تکمیل می‌شود. ۸ جیب کارت، دو جیب مخفی و محفظه اسکناس، نظم کامل را فراهم می‌کند.',
    colors: [
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    bestseller: true,
    featured: true,
    sold: 244,
    rating: 4.7,
    reviews: 58,
  },
  {
    slug: 'black-card-holder',
    name: 'کارت‌هلدر چرم مشکی',
    nameEn: 'Black Card Holder',
    category: 'wallets',
    price: 980000,
    compareAtPrice: null,
    image: 'wallet-02',
    gallery: ['detail-2'],
    material: 'چرم طبیعی صاف',
    dimensions: '۱۰ × ۷ سانتی‌متر',
    short: 'کارت‌هلدر مینیمال با زیپ برنجی؛ برای کسانی که سبک سفر می‌کنند.',
    description:
      'کارت‌هلدر مشکی با زیپ برنجی و شش جیب کارت، جایگزین سبکی برای کیف پول سنتی است. ابعاد کوچک آن به‌راحتی در جیب داخلی کت جای می‌گیرد.',
    colors: [{ color: 'مشکی', colorHex: '#1B1B1B' }],
    bestseller: false,
    featured: true,
    sold: 132,
    rating: 4.5,
    reviews: 31,
  },
  {
    slug: 'tan-leather-backpack',
    name: 'کوله‌پشتی چرم تان',
    nameEn: 'Tan Leather Backpack',
    category: 'backpacks',
    price: 7600000,
    compareAtPrice: 8400000,
    image: 'bag-09',
    gallery: ['detail-1'],
    material: 'چرم طبیعی، یراق برنجی',
    dimensions: '۴۰ × ۳۰ × ۱۴ سانتی‌متر',
    short: 'کوله‌پشتی چرم با جیب لپ‌تاپ؛ همراه شهری و سفرهای کوتاه.',
    description:
      'کوله‌پشتی تان با بندهای قابل تنظیم و جیب داخلی مخصوص لپ‌تاپ تا ۱۵ اینچ، برای روزهای شهری طراحی شده است. یراق برنجی و دوخت تقویت‌شده، دوام آن را تضمین می‌کند.',
    colors: [
      { color: 'عسلی', colorHex: '#B4823F' },
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
    ],
    bestseller: false,
    featured: true,
    sold: 66,
    rating: 4.6,
    reviews: 18,
  },
  {
    slug: 'brown-leather-briefcase',
    name: 'کیف اداری چرم قهوه‌ای',
    nameEn: 'Brown Leather Briefcase',
    category: 'men-bags',
    price: 10800000,
    compareAtPrice: null,
    image: 'bag-10',
    gallery: ['collection-men', 'detail-4'],
    material: 'چرم طبیعی ضخیم، آستر جیر',
    dimensions: '۳۸ × ۲۸ × ۱۰ سانتی‌متر',
    short: 'کیف اداری با محفظه لپ‌تاپ و قفل برنجی؛ رسمیت در جزئیات.',
    description:
      'کیف اداری ماجوری با چرم ضخیم و آستر جیر، ترکیبی از وقار و کارایی است. محفظه اختصاصی لپ‌تاپ، جیب مدارک و قفل برنجی، آن را به همراه مطمئن روزهای کاری تبدیل می‌کند.',
    colors: [
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    bestseller: true,
    featured: true,
    sold: 79,
    rating: 4.8,
    reviews: 23,
  },
  {
    slug: 'braided-leather-belt',
    name: 'کمربند بافت چرم',
    nameEn: 'Braided Leather Belt',
    category: 'accessories',
    price: 1450000,
    compareAtPrice: null,
    image: 'acc-01',
    gallery: ['detail-1'],
    material: 'چرم بافت دستی، سگک برنجی',
    dimensions: 'قابل تنظیم تا ۱۱۰ سانتی‌متر',
    short: 'کمربند بافت با سگک برنجی؛ جزئیاتی که استایل را کامل می‌کند.',
    description:
      'کمربند بافت ماجوری به‌صورت دستی بافته می‌شود و بدون سوراخ، در هر اندازه‌ای قابل تنظیم است. سگک برنجی مات، ظاهری اصیل و ماندگار ایجاد می‌کند.',
    colors: [
      { color: 'قهوه‌ای', colorHex: '#4A3227' },
      { color: 'مشکی', colorHex: '#1B1B1B' },
    ],
    sizes: ['۹۰', '۹۵', '۱۰۰', '۱۰۵'],
    bestseller: false,
    featured: true,
    sold: 97,
    rating: 4.5,
    reviews: 20,
  },
  {
    slug: 'camel-leather-pouch',
    name: 'کیف جیبی چرم شتری',
    nameEn: 'Camel Leather Pouch',
    category: 'accessories',
    price: 2150000,
    compareAtPrice: 2600000,
    image: 'acc-02',
    gallery: ['detail-3'],
    material: 'چرم طبیعی نرم',
    dimensions: '۲۲ × ۱۵ سانتی‌متر',
    short: 'پاکت چرمی چندکاره برای لوازم کوچک، عینک و کابل‌ها.',
    description:
      'این پاکت چرمی کوچک، برای نگهداری لوازم شخصی، عینک یا کابل‌های شارژ طراحی شده است. زیپ برنجی و آستر نرم، محافظت کامل را فراهم می‌کند.',
    colors: [
      { color: 'عسلی', colorHex: '#B4823F' },
      { color: 'کرم', colorHex: '#E4D7C1' },
    ],
    bestseller: false,
    featured: true,
    isNew: true,
    sold: 41,
    rating: 4.4,
    reviews: 9,
  },
];

const BLOG_CATEGORIES = [
  { slug: 'style', name: 'استایل' },
  { slug: 'care', name: 'مراقبت از چرم' },
  { slug: 'guide', name: 'راهنمای خرید' },
];

const POSTS = [
  {
    slug: 'how-to-match-bag-and-shoes',
    title: 'چگونه کیف و کفش خود را ست کنیم؟',
    category: 'style',
    image: '/images/editorial/blog-1.jpg',
    readMinutes: 6,
    excerpt:
      'ست کردن کیف و کفش همیشه به معنی هم‌رنگ بودن نیست. در این راهنما یاد می‌گیرید چطور با تناسبی از رنگ، بافت و فرم، استایلی هماهنگ بسازید.',
    body: `## قانون هم‌رنگی را فراموش کنید
ست کردن کیف و کفش به معنی جفت‌کردن دقیق رنگ‌ها نیست. در استایل مدرن، هماهنگی از جنس بافت و تناژ رنگ ساخته می‌شود، نه از تطابق کامل.

## از تناژهای نزدیک استفاده کنید
اگر کیف قهوه‌ای شکلاتی دارید، کفش عسلی یا کرم بهترین همراه اوست. این تناژهای نزدیک، عمق بصری ایجاد می‌کنند و استایل را یکنواخت نمی‌کنند.

## بافت را جدی بگیرید
چرم صیقلی در کنار جیر، ترکیبی است که در استایل‌های حرفه‌ای زیاد دیده می‌شود. تفاوت بافت، به همان اندازه تفاوت رنگ اهمیت دارد.

## فرم را با اندام هماهنگ کنید
کیف‌های ساختاریافته با کفش‌های رسمی بهتر می‌نشینند و کیف‌های نرم با کفش‌های راحت روزمره. هماهنگی فرم، استایل را منسجم‌تر نشان می‌دهد.

## سه نکته پایانی
- برای مجالس رسمی، مشکی و قهوه‌ای تیره امن‌ترین انتخاب‌ها هستند.
- در استایل روزمره، یک قطعه روشن کافی است.
- کیف و کفش چرم طبیعی با گذر زمان به هم نزدیک‌تر می‌شوند.`,
  },
  {
    slug: 'choosing-formal-shoes',
    title: 'انتخاب کفش رسمی مناسب برای قرارها',
    category: 'guide',
    image: '/images/editorial/blog-2.jpg',
    readMinutes: 5,
    excerpt:
      'دربی، آکسفورد یا لوفر؟ انتخاب کفش رسمی به نوع قرار، فصل و حتی فرم پا بستگی دارد. این راهنما به شما کمک می‌کند درست انتخاب کنید.',
    body: `## آکسفورد؛ رسمی‌ترین گزینه
اگر قرار کاری مهمی دارید، آکسفورد مشکی با بند بسته انتخاب بی‌نقصی است. این کفش با کت‌وشلوار تیره بهترین هماهنگی را دارد.

## دربی؛ میان رسمی و روزمره
دربی کمی راحت‌تر و بازتر است و با شلوار پارچه‌ای یا جین تیره هم خوب می‌نشیند. اگر فقط یک کفش چرم می‌خرید، دربی قهوه‌ای انتخاب هوشمندانه‌ای است.

## لوفر؛ برای قرارهای غیررسمی
لوفر بدون بند، راحت و سریع است. برای قرارهای شام و مهمانی‌های دوستانه، لوفر جیر یا چرم عسلی ظاهری مدرن می‌سازد.

## نکته اندازه
همیشه کفش چرم را در انتهای روز امتحان کنید؛ پا در پایان روز کمی بزرگ‌تر است. نیم‌سایز بزرگ‌تر با جوراب نازک، راحت‌ترین انتخاب است.`,
  },
  {
    slug: 'leather-care-guide',
    title: 'راهنمای جامع مراقبت از چرم طبیعی',
    category: 'care',
    image: '/images/editorial/blog-3.jpg',
    readMinutes: 8,
    excerpt:
      'چرم طبیعی زنده است؛ با مراقبت درست سال‌ها زیبا می‌ماند. از تمیز کردن هفتگی تا نگهداری فصلی، همه‌چیز در این راهنما.',
    body: `## چرم را از آفتاب دور نگه دارید
نور مستقیم خورشید رنگ چرم را می‌پراند و آن را خشک می‌کند. کیف و کفش چرمی را در کمد بسته و دور از پنجره نگه دارید.

## تمیز کردن هفتگی
با یک پارچه نخی نرم و کمی مرطوب، گرد و غبار را پاک کنید. از دستمال مرطوب الکلی استفاده نکنید؛ الکل چرم را خشک می‌کند.

## تغذیه فصلی چرم
هر سه ماه، یک لایه نازک واکس یا کرم مخصوص چرم بزنید. این کار انعطاف‌پذیری چرم را حفظ می‌کند و از ترک خوردن جلوگیری می‌کند.

## اگر خیس شد
هرگز چرم خیس را روی بخاری یا با سشوار خشک نکنید. آن را در دمای اتاق و دور از حرارت قرار دهید و بعد از خشک شدن کامل، واکس بزنید.

## نگهداری کفش
از قالب کفش (شوهورن) استفاده کنید تا فرم کفش حفظ شود. کفش‌ها را به‌صورت چرخشی بپوشید تا هر جفت فرصت استراحت داشته باشد.`,
  },
  {
    slug: 'leather-colors-by-season',
    title: 'رنگ‌های چرم و انتخاب درست برای هر فصل',
    category: 'style',
    image: '/images/editorial/detail-1.jpg',
    readMinutes: 4,
    excerpt:
      'کرم در بهار، عسلی در پاییز و مشکی در زمستان؛ چگونه رنگ چرم را با فصل و کمد لباس خود هماهنگ کنیم؟',
    body: `## بهار و تابستان؛ تناژهای روشن
کرم، نود و عسلی روشن در فصل گرم سبک‌تر دیده می‌شوند و با پارچه‌های کتان و رنگ‌های خنثی هماهنگ‌اند.

## پاییز؛ گرم‌ترین پالت
قهوه‌ای شکلاتی، عسلی و زیتونی بهترین انتخاب‌های پاییز هستند. این رنگ‌ها با بافت‌های پشمی و جیر عالی می‌نشینند.

## زمستان؛ تیره و ماندگار
مشکی و قهوه‌ای تیره در زمستان هم مقاوم‌ترند و هم رسمی‌تر. یک کیف مشکی خوب، سال‌ها همراه شماست.

## قاعده طلایی
قبل از خرید، رنگ کیف یا کفش را کنار سه دست لباس اصلی کمد خود بگذارید. اگر با هر سه هماهنگ بود، انتخاب درستی است.`,
  },
];

async function main() {
  console.log('🌱 Seeding MAJORI…');

  // Users
  const adminHash = await bcrypt.hash('admin1234', 10);
  const customerHash = await bcrypt.hash('customer1234', 10);

  await prisma.user.upsert({
    where: { email: 'admin@majori.ir' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@majori.ir',
      passwordHash: adminHash,
      name: 'مدیر ماجوری',
      phone: '09121234567',
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'sara@example.com' },
    update: {},
    create: {
      email: 'sara@example.com',
      passwordHash: customerHash,
      name: 'سارا محمدی',
      phone: '09351112233',
      role: 'CUSTOMER',
    },
  });

  // Categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, image: cat.image, sortOrder: cat.sortOrder, nameEn: cat.nameEn, group: cat.group },
      create: {
        slug: cat.slug,
        name: cat.name,
        nameEn: cat.nameEn,
        group: cat.group,
        image: cat.image,
        sortOrder: cat.sortOrder,
        featured: true,
      },
    });
  }
  const categories = await prisma.category.findMany();
  const catId = (slug: string) => categories.find((c) => c.slug === slug)!.id;

  // Products
  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        categoryId: catId(p.category),
        featured: p.featured ?? false,
        bestseller: p.bestseller ?? false,
        isNew: p.isNew ?? false,
      },
      create: {
        slug: p.slug,
        name: p.name,
        nameEn: p.nameEn,
        categoryId: catId(p.category),
        shortDescription: p.short,
        description: p.description,
        material: p.material,
        dimensions: p.dimensions,
        care: 'با پارچه نرم و خشک تمیز کنید. از مواد شیمیایی و نور مستقیم خورشید دور نگه دارید.',
        sku: `MJ-${p.image.toUpperCase().replace('-', '')}`,
        price: p.price,
        compareAtPrice: p.compareAtPrice,
        rating: p.rating,
        reviewCount: p.reviews,
        stock: 24,
        featured: p.featured ?? false,
        bestseller: p.bestseller ?? false,
        isNew: p.isNew ?? false,
        soldCount: p.sold,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });

    const gallery = [
      `/images/products/${p.image}.jpg`,
      ...p.gallery.map((g) =>
        ['detail-1', 'detail-2', 'detail-3', 'detail-4', 'detail-5', 'story', 'collection-women', 'collection-men'].includes(g)
          ? `/images/editorial/${g}.jpg`
          : `/images/products/${g}.jpg`
      ),
    ];

    await prisma.productImage.createMany({
      data: gallery.map((url, i) => ({ productId: product.id, url, alt: p.name, sortOrder: i })),
    });

    const sizes = (p as { sizes?: string[] }).sizes || [null];
    const variants = [];
    for (const color of p.colors) {
      for (const size of sizes) {
        variants.push({
          productId: product.id,
          color: color.color,
          colorHex: color.colorHex,
          size: size,
          stock: 3 + Math.floor(Math.random() * 6),
        });
      }
    }
    await prisma.productVariant.createMany({ data: variants });

    // A couple of approved reviews per product (idempotent by author+product)
    const existingReviews = await prisma.review.count({ where: { productId: product.id } });
    if (existingReviews === 0) {
      const authors = ['نیلوفر ک.', 'امیر ر.', 'مهسا ت.', 'رضا ص.'];
      const bodies = [
        'کیفیت چرم فوق‌العاده است، دقیقاً مثل تصاویر. بسته‌بندی هم بسیار مرتب بود.',
        'بعد از چند ماه استفاده، هنوز شکل و رنگش حفظ شده. ارزش خرید داشت.',
        'سایز و رنگ مطابق توضیحات بود. ارسال سریع انجام شد.',
        'طراحی مینیمال و کیفیت دوخت خیلی خوبه. پیشنهاد می‌کنم.',
      ];
      await prisma.review.createMany({
        data: authors.map((authorName, i) => ({
          productId: product.id,
          authorName,
          rating: i === 3 ? 4 : 5,
          title: i === 0 ? 'کیفیت عالی' : null,
          body: bodies[i],
        })),
      });
    }
  }

  // Hero slides
  const slides = [
    {
      id: 'slide-1',
      eyebrow: 'DORSA COLLECTIONS',
      title: 'تجربه‌ای فراتر از زیبایی',
      description: 'ترکیبی از ظرافت، کیفیت و طراحی ماندگار در مجموعه محصولات چرمی ما.',
      ctaLabel: 'مشاهده کالکشن',
      ctaHref: '/shop',
      image: '/images/editorial/hero-1.jpg',
      sortOrder: 1,
    },
    {
      id: 'slide-2',
      eyebrow: "MEN'S EDITION",
      title: 'کفش‌هایی که با شما قد می‌کشند',
      description: 'چرم دست‌دوز، زیره چرمی و فرمی که سال‌ها ماندگار می‌ماند.',
      ctaLabel: 'کالکشن مردانه',
      ctaHref: '/shop?category=men-shoes',
      image: '/images/editorial/hero-2.jpg',
      sortOrder: 2,
    },
    {
      id: 'slide-3',
      eyebrow: 'ATELIER MAJORI',
      title: 'هنر دوخت دستی، در هر جزئیات',
      description: 'هر قطعه ماجوری در بیش از ۴۰ مرحله ساخته می‌شود؛ آرام، دقیق و ماندگار.',
      ctaLabel: 'درباره ماجوری',
      ctaHref: '/about',
      image: '/images/editorial/hero-3.jpg',
      sortOrder: 3,
    },
  ];
  for (const slide of slides) {
    await prisma.heroSlide.upsert({ where: { id: slide.id }, update: slide, create: slide });
  }

  // Banners
  const banners = [
    {
      id: 'banner-women',
      placement: 'home-collection',
      title: 'کالکشن‌های زنانه',
      subtitle: 'کیف‌های کلاسیک و ماندگار',
      ctaLabel: 'مشاهده محصولات',
      ctaHref: '/shop?category=women-bags',
      image: '/images/editorial/collection-women.jpg',
      sortOrder: 1,
    },
    {
      id: 'banner-men',
      placement: 'home-collection',
      title: 'کالکشن‌های مردانه',
      subtitle: 'کفش‌های کلاسیک و رسمی',
      ctaLabel: 'مشاهده محصولات',
      ctaHref: '/shop?category=men-shoes',
      image: '/images/editorial/collection-men.jpg',
      sortOrder: 2,
    },
  ];
  for (const banner of banners) {
    await prisma.banner.upsert({ where: { id: banner.id }, update: banner, create: banner });
  }

  // Blog
  for (const c of BLOG_CATEGORIES) {
    await prisma.blogCategory.upsert({ where: { slug: c.slug }, update: { name: c.name }, create: c });
  }
  const blogCategories = await prisma.blogCategory.findMany();

  for (const post of POSTS) {
    const category = blogCategories.find((c) => c.slug === post.category)!;
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: { title: post.title, excerpt: post.excerpt, body: post.body, image: post.image },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        body: post.body,
        image: post.image,
        readMinutes: post.readMinutes,
        categoryId: category.id,
        featured: true,
      },
    });
  }

  // Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: { code: 'WELCOME10', type: 'PERCENT', value: 10, minSubtotal: 2000000, active: true },
  });
  await prisma.coupon.upsert({
    where: { code: 'MAJORI200' },
    update: {},
    create: { code: 'MAJORI200', type: 'FIXED', value: 200000, minSubtotal: 3000000, active: true },
  });

  // Demo order history
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const first = await prisma.product.findFirst({ where: { slug: 'tan-top-handle-bag' }, include: { images: true } });
    const second = await prisma.product.findFirst({ where: { slug: 'brown-leather-derby' }, include: { images: true } });
    if (first && second) {
      await prisma.order.create({
        data: {
          number: 'MJ-14040115-4821',
          userId: customer.id,
          customerName: 'سارا محمدی',
          email: 'sara@example.com',
          phone: '09351112233',
          province: 'تهران',
          city: 'تهران',
          postalCode: '1968874512',
          address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
          shippingMethod: 'standard',
          shippingCost: 49000,
          subtotal: first.price,
          discount: 0,
          total: first.price + 49000,
          status: 'DELIVERED',
          paymentStatus: 'PAID',
          items: {
            create: [
              {
                productId: first.id,
                name: first.name,
                color: 'عسلی',
                image: first.images[0]?.url,
                unitPrice: first.price,
                quantity: 1,
              },
            ],
          },
        },
      });
      await prisma.order.create({
        data: {
          number: 'MJ-14040218-7734',
          userId: customer.id,
          customerName: 'سارا محمدی',
          email: 'sara@example.com',
          phone: '09351112233',
          province: 'تهران',
          city: 'تهران',
          postalCode: '1968874512',
          address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
          shippingMethod: 'express',
          shippingCost: 89000,
          subtotal: second.price,
          discount: 0,
          total: second.price + 89000,
          status: 'SHIPPED',
          paymentStatus: 'PAID',
          items: {
            create: [
              {
                productId: second.id,
                name: second.name,
                color: 'قهوه‌ای',
                size: '۴۲',
                image: second.images[0]?.url,
                unitPrice: second.price,
                quantity: 1,
              },
            ],
          },
        },
      });
    }
  }

  console.log('✅ Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
