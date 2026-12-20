import bcrypt from 'bcryptjs';
import { pool, waitForDb } from '../src/db.js';

const categories = [
  { slug: 'brakes', name: 'ترمزها', image: '/images/products/disc.jpg', description: 'دیسک، لنت و کالیپر ترمز با استانداردهای ایمنی جهانی.' },
  { slug: 'filters', name: 'فیلترها', image: '/images/products/airfilter.jpg', description: 'فیلتر هوا، روغن و کابین برای تنفس سالم موتور.' },
  { slug: 'suspension', name: 'سیستم تعلیق', image: '/images/products/shock.jpg', description: 'کمک فنر، فنر لول و قطعات تعلیق برای سواری پایدار.' },
  { slug: 'engine', name: 'قطعات موتور', image: '/images/products/plugs.svg', description: 'شمع، تسمه تایم و قطعات اصلی موتور.' },
  { slug: 'exhaust', name: 'اگزوز', image: '/images/products/exhaust.jpg', description: 'اگزوز اسپرت و منیفولد با صدای اصیل.' },
  { slug: 'lighting', name: 'چراغ و روشنایی', image: '/images/products/headlight.svg', description: 'چراغ جلو، لامپ LED و زنون با نوردهی بالا.' },
  { slug: 'battery', name: 'باتری', image: '/images/products/battery.svg', description: 'باتری‌های سیلد و AGM با گارانتی معتبر.' },
  { slug: 'wheels', name: 'رینگ و لاستیک', image: '/images/products/rim.svg', description: 'رینگ آلومینیومی و لاستیک‌های عملکردی.' },
  { slug: 'body', name: 'قطعات بدنه', image: '/images/products/mirror.svg', description: 'آینه، سپر و قطعات بدنه با رنگ کارخانه.' },
  { slug: 'accessories', name: 'لوازم جانبی خودرو', image: '/images/products/accessory.svg', description: 'لوازم مراقبت، ابزار و تجهیزات خودرو.' },
  { slug: 'drivetrain', name: 'سیستم انتقال قدرت', image: '/images/products/clutch.svg', description: 'کیت کلاچ، دیسک و بلبرینگ انتقال قدرت.' },
  { slug: 'oils', name: 'روغن و روانکارها', image: '/images/products/oil.svg', description: 'روغن موتور و روانکارهای تمام‌سنتتیک.' },
];

const brands = [
  { slug: 'brembo', name: 'Brembo', country: 'ایتالیا', description: 'پیشرو جهانی در سیستم‌های ترمز عملکردی.' },
  { slug: 'bosch', name: 'Bosch', country: 'آلمان', description: 'تأمین‌کننده اصلی قطعات برقی و مصرفی خودرو.' },
  { slug: 'ngk', name: 'NGK', country: 'ژاپن', description: 'تخصص در شمع و سنسورهای احتراق.' },
  { slug: 'kn', name: 'K&N', country: 'آمریکا', description: 'فیلترهای هوای قابل شست‌وشو با جریان بالا.' },
  { slug: 'kyb', name: 'KYB', country: 'ژاپن', description: 'کمک فنر و سیستم تعلیق OEM.' },
  { slug: 'flowmaster', name: 'Flowmaster', country: 'آمریکا', description: 'اگزوزهای اسپرت با آکوستیک اختصاصی.' },
  { slug: 'bilstein', name: 'Bilstein', country: 'آلمان', description: 'کمک فنرهای عملکردی برای رانندگی دقیق.' },
  { slug: 'philips', name: 'Philips', country: 'هلند', description: 'روشنایی خودرو با فناوری LED.' },
  { slug: 'castrol', name: 'Castrol', country: 'انگلستان', description: 'روانکارهای موتوری با فرمول مسابقه‌ای.' },
  { slug: 'sachs', name: 'Sachs', country: 'آلمان', description: 'کلاچ و قطعات انتقال قدرت.' },
  { slug: 'rtx', name: 'RTX', country: 'کانادا', description: 'رینگ‌های آلومینیومی سبک و مقاوم.' },
  { slug: 'valeo', name: 'Valeo', country: 'فرانسه', description: 'روشنایی و سیستم‌های الکترونیکی خودرو.' },
];

const vehicles = [
  { make: 'BMW', model: '320i', year_from: 2016, year_to: 2023 },
  { make: 'BMW', model: '520i', year_from: 2017, year_to: 2022 },
  { make: 'BMW', model: 'X3', year_from: 2018, year_to: 2023 },
  { make: 'Mercedes-Benz', model: 'C200', year_from: 2015, year_to: 2021 },
  { make: 'Mercedes-Benz', model: 'E250', year_from: 2016, year_to: 2022 },
  { make: 'Toyota', model: 'Camry', year_from: 2015, year_to: 2023 },
  { make: 'Toyota', model: 'Corolla', year_from: 2014, year_to: 2022 },
  { make: 'Toyota', model: 'Land Cruiser', year_from: 2010, year_to: 2021 },
  { make: 'Hyundai', model: 'Tucson', year_from: 2016, year_to: 2022 },
  { make: 'Hyundai', model: 'Sonata', year_from: 2015, year_to: 2021 },
  { make: 'Kia', model: 'Sportage', year_from: 2016, year_to: 2022 },
  { make: 'Kia', model: 'Cerato', year_from: 2015, year_to: 2020 },
  { make: 'Peugeot', model: '206', year_from: 2005, year_to: 2012 },
  { make: 'Peugeot', model: '405', year_from: 1995, year_to: 2003 },
  { make: 'Peugeot', model: 'Pars', year_from: 2003, year_to: 2011 },
  { make: 'Renault', model: 'L90', year_from: 2007, year_to: 2013 },
  { make: 'Renault', model: 'Sandero', year_from: 2013, year_to: 2018 },
  { make: 'Iran Khodro', model: 'Samand', year_from: 2003, year_to: 2019 },
  { make: 'Iran Khodro', model: 'Dena', year_from: 2012, year_to: 2021 },
  { make: 'Saipa', model: 'Shahin', year_from: 2019, year_to: 2023 },
  { make: 'Saipa', model: 'Quick', year_from: 2009, year_to: 2019 },
];

const products = [
  {
    slug: 'brembo-xtra-brake-disc-front',
    name: 'دیسک ترمز برمبو سری Xtra جلو',
    sku: 'BRM-XT-2456',
    brand: 'brembo',
    category: 'brakes',
    price: 4850000,
    compare_price: 6200000,
    stock: 18,
    rating: 4.9,
    review_count: 842,
    sold_count: 320,
    is_featured: true,
    badges: ['پرفروش'],
    image: '/images/products/disc.jpg',
    short_desc: 'دیسک ترمز سوراخ‌دار با خنک‌کاری بالا و پایداری در ترمزهای شدید.',
    description:
      'دیسک ترمز برمبو سری Xtra با الگوی سوراخ‌کاری و شیاردار، پایداری حرارتی بالایی در رانندگی شهری و ورزشی ارائه می‌دهد. آلیاژ چدن با کربن بالا، مقاومت در برابر تاب‌برداشتن و لرزش را افزایش می‌دهد و همراه با لنت‌های استاندارد عملکردی، مسافت ترمز را کاهش می‌دهد.',
    specs: [
      { label: 'قطر دیسک', value: '۳۳۰ میلی‌متر' },
      { label: 'ضخامت', value: '۲۸ میلی‌متر' },
      { label: 'نوع', value: 'سوراخ‌دار و شیاردار' },
      { label: 'جنس', value: 'چدن با کربن بالا' },
      { label: 'محل نصب', value: 'محور جلو' },
      { label: 'گارانتی', value: '۱۸ ماه ضمانت اصالت' },
    ],
    compat: [['BMW', '320i'], ['BMW', '520i'], ['Mercedes-Benz', 'C200']],
  },
  {
    slug: 'brembo-front-brake-pads',
    name: 'لنت ترمز جلو برمبو',
    sku: 'BRM-PD-0912',
    brand: 'brembo',
    category: 'brakes',
    price: 1890000,
    compare_price: 2350000,
    stock: 34,
    rating: 4.8,
    review_count: 1245,
    sold_count: 410,
    is_featured: true,
    badges: ['پرفروش'],
    image: '/images/products/pads.jpg',
    short_desc: 'لنت سرامیکی با گرد و غبار کم و ترمزگیری نرم و بی‌صدا.',
    description:
      'لنت ترمز برمبو با ترکیب سرامیکی، عملکرد یکنواخت در دماهای مختلف و گرد و غبار بسیار کم را ارائه می‌کند. صفحه پشتی با پوشش ضدزنگ و شیم‌های ضدلرزش، صدای ترمز را به حداقل می‌رساند.',
    specs: [
      { label: 'ترکیب', value: 'سرامیکی' },
      { label: 'محل نصب', value: 'محور جلو' },
      { label: 'تعداد در بسته', value: '۴ عدد' },
      { label: 'دمای کارکرد', value: 'تا ۶۵۰ درجه' },
      { label: 'گارانتی', value: '۱۲ ماه' },
    ],
    compat: [['BMW', '320i'], ['Toyota', 'Camry'], ['Hyundai', 'Sonata']],
  },
  {
    slug: 'kn-air-filter-33-2456',
    name: 'فیلتر هوای K&N مدل 33-2456',
    sku: 'KN-33-2456',
    brand: 'kn',
    category: 'filters',
    price: 3250000,
    compare_price: 4100000,
    stock: 22,
    rating: 4.9,
    review_count: 961,
    sold_count: 288,
    is_featured: true,
    badges: ['پرفروش'],
    image: '/images/products/airfilter.jpg',
    short_desc: 'فیلتر پنلی قابل شست‌وشو با جریان هوای بالا و گارانتی یک میلیون کیلومتر.',
    description:
      'فیلتر هوای K&N با لایه‌های روغن‌اندود شده، ذرات ریز را جدا می‌کند و در عین حال جریان هوا را افزایش می‌دهد. قابل شست‌وشو و استفاده مجدد است و برای خودروهای توربو و تنفس طبیعی مناسب است.',
    specs: [
      { label: 'نوع', value: 'پنلی قابل شست‌وشو' },
      { label: 'جنس', value: 'پنبه‌ای چندلایه' },
      { label: 'افزایش جریان هوا', value: 'تا ۵۰٪' },
      { label: 'گارانتی', value: 'یک میلیون کیلومتر' },
    ],
    compat: [['BMW', '320i'], ['Kia', 'Sportage'], ['Hyundai', 'Tucson']],
  },
  {
    slug: 'bilstein-b6-shock-absorber',
    name: 'کمک فنر بیلشتاین B6',
    sku: 'BLS-B6-4412',
    brand: 'bilstein',
    category: 'suspension',
    price: 6900000,
    compare_price: 8500000,
    stock: 12,
    rating: 4.7,
    review_count: 634,
    sold_count: 152,
    is_featured: true,
    badges: ['پیشنهاد ویژه'],
    image: '/images/products/shock.jpg',
    short_desc: 'کمک فنر گازی با کنترل دقیق بدنه در پیچ‌ها و جاده‌های ناهموار.',
    description:
      'کمک فنر بیلشتاین B6 با فناوری گاز نیتروژن و شیرهای دقیق، تماس لاستیک با جاده را حفظ می‌کند و فرمان‌پذیری را در سرعت‌های بالا بهبود می‌دهد. مناسب جایگزینی قطعه اصلی با کیفیت بالاتر.',
    specs: [
      { label: 'نوع', value: 'گازی مونوتوب' },
      { label: 'محل نصب', value: 'جلو' },
      { label: 'سازگاری', value: 'بدون تغییر ارتفاع' },
      { label: 'گارانتی', value: '۲۴ ماه' },
    ],
    compat: [['BMW', '520i'], ['Mercedes-Benz', 'E250'], ['Toyota', 'Corolla']],
  },
  {
    slug: 'philips-led-h7-ultinon',
    name: 'لامپ LED فیلیپس H7 اولتینون',
    sku: 'PHL-LED-H7',
    brand: 'philips',
    category: 'lighting',
    price: 1650000,
    compare_price: 2100000,
    stock: 40,
    rating: 4.6,
    review_count: 1102,
    sold_count: 512,
    is_featured: true,
    badges: ['پرفروش'],
    image: '/images/products/led.jpg',
    short_desc: 'نور سفید ۶۰۰۰ کلوین با مصرف پایین و نصب بدون تغییر سیم‌کشی.',
    description:
      'لامپ LED فیلیپس اولتینون با تراشه‌های باکیفیت و سیستم خنک‌کاری فعال، نوردهی یکنواخت و عمر طولانی دارد. الگوی نور مطابق استاندارد است تا چشم رانندگان مقابل را آزار ندهد.',
    specs: [
      { label: 'سوکت', value: 'H7' },
      { label: 'دمای رنگ', value: '۶۰۰۰ کلوین' },
      { label: 'توان', value: '۲۰ وات' },
      { label: 'عمر مفید', value: '۳۰۰۰ ساعت' },
    ],
    compat: [['Peugeot', '206'], ['Peugeot', 'Pars'], ['Kia', 'Cerato'], ['Hyundai', 'Tucson']],
  },
  {
    slug: 'flowmaster-super-44-exhaust',
    name: 'اگزوز اسپرت فلوماستر سوپر ۴۴',
    sku: 'FLM-S44-8821',
    brand: 'flowmaster',
    category: 'exhaust',
    price: 7450000,
    compare_price: 9000000,
    stock: 7,
    rating: 4.5,
    review_count: 753,
    sold_count: 96,
    is_featured: true,
    badges: ['جدید'],
    image: '/images/products/exhaust.jpg',
    short_desc: 'صدای عمیق و افزایش جریان گازهای خروجی با فولاد ضدزنگ.',
    description:
      'اگزوز فلوماستر سوپر ۴۴ با طراحی محفظه داخلی اختصاصی، صدای عمیق و کم‌لرزش ایجاد می‌کند و جریان گازهای خروجی را بهبود می‌دهد. بدنه فولاد ضدزنگ ۴۰۹ با جوش‌های تمام‌نفوذ.',
    specs: [
      { label: 'جنس', value: 'فولاد ضدزنگ ۴۰۹' },
      { label: 'قطر ورودی', value: '۲.۵ اینچ' },
      { label: 'نوع', value: 'تک‌محفظه' },
      { label: 'گارانتی', value: '۱۸ ماه' },
    ],
    compat: [['Toyota', 'Camry'], ['Hyundai', 'Sonata'], ['Kia', 'Sportage']],
  },
  {
    slug: 'rtx-alloy-wheel-17',
    name: 'رینگ آلومینیومی RTX ۱۷ اینچ',
    sku: 'RTX-17-7635',
    brand: 'rtx',
    category: 'wheels',
    price: 14900000,
    compare_price: 17500000,
    stock: 9,
    rating: 4.8,
    review_count: 632,
    sold_count: 74,
    is_featured: true,
    badges: ['پیشنهاد ویژه'],
    image: '/images/products/rim.svg',
    short_desc: 'رینگ ریخته‌گری کم‌وزن با پوشش مشکی مات مقاوم.',
    description:
      'رینگ RTX با طراحی پنج‌پره و ریخته‌گری کم‌فشار، وزن را کاهش و خنک‌کاری ترمز را بهبود می‌دهد. پوشش پودری مشکی مات در برابر نمک و رطوبت مقاوم است.',
    specs: [
      { label: 'قطر', value: '۱۷ اینچ' },
      { label: 'فاصله پیچ', value: '۵×۱۱۴.۳' },
      { label: 'رنگ', value: 'مشکی مات' },
      { label: 'جنس', value: 'آلومینیوم A356' },
    ],
    compat: [['BMW', '320i'], ['Toyota', 'Camry'], ['Kia', 'Sportage']],
  },
  {
    slug: 'bosch-s4-battery-74ah',
    name: 'باتری بوش ۷۴ آمپر سیلد',
    sku: 'BSH-S4-74',
    brand: 'bosch',
    category: 'battery',
    price: 5600000,
    stock: 15,
    rating: 4.7,
    review_count: 508,
    sold_count: 230,
    badges: [],
    image: '/images/products/battery.svg',
    short_desc: 'باتری بدون نیاز به سرویس با جریان راه‌اندازی بالا.',
    description:
      'باتری بوش S4 با فناوری سیلد و شبکه سربی مقاوم، جریان راه‌اندازی بالا و عمر طولانی دارد. مناسب خودروهای با تجهیزات برقی زیاد.',
    specs: [
      { label: 'ظرفیت', value: '۷۴ آمپر ساعت' },
      { label: 'جریان راه‌اندازی', value: '۶۸۰ آمپر' },
      { label: 'نوع', value: 'سیلد بدون سرویس' },
      { label: 'گارانتی', value: '۱۸ ماه' },
    ],
    compat: [['Toyota', 'Camry'], ['Hyundai', 'Tucson'], ['Iran Khodro', 'Samand']],
  },
  {
    slug: 'ngk-iridium-spark-plug',
    name: 'شمع ایریدیم NGK',
    sku: 'NGK-IR-7789',
    brand: 'ngk',
    category: 'engine',
    price: 480000,
    compare_price: 620000,
    stock: 120,
    rating: 4.9,
    review_count: 1876,
    sold_count: 940,
    badges: ['پرفروش'],
    image: '/images/products/plugs.svg',
    short_desc: 'احتراق کامل‌تر، استارت سریع‌تر و مصرف سوخت بهینه.',
    description:
      'شمع ایریدیم NGK با الکترود مرکزی باریک، ولتاژ کمتر برای جرقه‌زنی نیاز دارد و احتراق کامل‌تری ایجاد می‌کند. عمر مفید بالاتر و پایداری در دورهای بالا از مزایای آن است.',
    specs: [
      { label: 'جنس الکترود', value: 'ایریدیم' },
      { label: 'فاصله الکترود', value: '۰.۸ میلی‌متر' },
      { label: 'تعداد در بسته', value: '۱ عدد' },
      { label: 'عمر مفید', value: '۸۰٬۰۰۰ کیلومتر' },
    ],
    compat: [['Peugeot', '206'], ['Peugeot', 'Pars'], ['Saipa', 'Quick'], ['Kia', 'Cerato']],
  },
  {
    slug: 'castrol-edge-5w30-oil',
    name: 'روغن موتور کاسترول EDGE 5W-30',
    sku: 'CST-EDGE-530',
    brand: 'castrol',
    category: 'oils',
    price: 1250000,
    compare_price: 1480000,
    stock: 60,
    rating: 4.8,
    review_count: 2140,
    sold_count: 1200,
    badges: ['پرفروش'],
    image: '/images/products/oil.svg',
    short_desc: 'روغن تمام‌سنتتیک با محافظت بالا در دماهای شدید.',
    description:
      'روغن کاسترول EDGE با فناوری Fluid Titanium، اصطکاک را کاهش می‌دهد و در شرایط سخت شهری از موتور محافظت می‌کند. مناسب موتورهای بنزینی مدرن با توربو.',
    specs: [
      { label: 'گرانروی', value: '5W-30' },
      { label: 'نوع', value: 'تمام‌سنتتیک' },
      { label: 'حجم', value: '۴ لیتر' },
      { label: 'استاندارد', value: 'API SN/CF' },
    ],
    compat: [['BMW', '320i'], ['Hyundai', 'Tucson'], ['Iran Khodro', 'Dena']],
  },
  {
    slug: 'sachs-clutch-kit',
    name: 'کیت کلاچ ساکس',
    sku: 'SCH-KIT-3200',
    brand: 'sachs',
    category: 'drivetrain',
    price: 9800000,
    compare_price: 11900000,
    stock: 6,
    rating: 4.6,
    review_count: 318,
    sold_count: 58,
    badges: ['جدید'],
    image: '/images/products/clutch.svg',
    short_desc: 'کیت کامل شامل دیسک، صفحه فشار و بلبرینگ رهاکن.',
    description:
      'کیت کلاچ ساکس با دیسک آج‌دار و صفحه فشار کالیبره، انتقال قدرت نرم و پایداری در بارهای سنگین را تضمین می‌کند. شامل بلبرینگ رهاکن و ابزار تراز.',
    specs: [
      { label: 'محتویات', value: 'دیسک، صفحه فشار، بلبرینگ' },
      { label: 'قطر', value: '۲۲۸ میلی‌متر' },
      { label: 'نوع', value: 'خشک تک‌صفحه' },
      { label: 'گارانتی', value: '۱۲ ماه' },
    ],
    compat: [['Peugeot', '405'], ['Peugeot', 'Pars'], ['Renault', 'L90']],
  },
  {
    slug: 'valeo-headlight-assembly',
    name: 'چراغ جلوی کامل والئو',
    sku: 'VLO-HL-9012',
    brand: 'valeo',
    category: 'lighting',
    price: 8900000,
    stock: 4,
    rating: 4.5,
    review_count: 216,
    sold_count: 41,
    badges: [],
    image: '/images/products/headlight.svg',
    short_desc: 'چراغ جلو پروجکتوری با لنز شفاف و تنظیم برقی.',
    description:
      'چراغ جلوی والئو با لنز پلی‌کربنات ضدخش و رفلکتور چندوجهی، نوردهی دقیق و ظاهری مدرن ارائه می‌دهد. سازگار با تنظیم ارتفاع برقی خودرو.',
    specs: [
      { label: 'نوع', value: 'پروجکتوری' },
      { label: 'لنز', value: 'پلی‌کربنات ضدخش' },
      { label: 'سمت', value: 'راست' },
      { label: 'گارانتی', value: '۱۲ ماه' },
    ],
    compat: [['Toyota', 'Corolla'], ['Kia', 'Cerato'], ['Hyundai', 'Sonata']],
  },
  {
    slug: 'power-mirror-body-part',
    name: 'آینه بغل برقی با راهنما',
    sku: 'BDY-MR-5521',
    brand: 'valeo',
    category: 'body',
    price: 4200000,
    stock: 11,
    rating: 4.4,
    review_count: 187,
    sold_count: 66,
    badges: [],
    image: '/images/products/mirror.svg',
    short_desc: 'آینه برقی تاشو با گرم‌کن و چراغ راهنمای LED.',
    description:
      'آینه بغل برقی با موتور تاشو، گرم‌کن شیشه و چراغ راهنمای LED. پوسته با رنگ مشکی آماده رنگ‌آمیزی مطابق رنگ بدنه.',
    specs: [
      { label: 'عملکرد', value: 'برقی تاشو' },
      { label: 'گرم‌کن', value: 'دارد' },
      { label: 'راهنمای LED', value: 'دارد' },
      { label: 'سمت', value: 'چپ' },
    ],
    compat: [['Toyota', 'Camry'], ['Hyundai', 'Tucson'], ['Iran Khodro', 'Samand']],
  },
  {
    slug: 'autodrive-care-kit',
    name: 'کیت مراقبت و ابزار خودرو اتو درایو',
    sku: 'AD-KIT-0042',
    brand: 'bosch',
    category: 'accessories',
    price: 1150000,
    compare_price: 1450000,
    stock: 45,
    rating: 4.3,
    review_count: 402,
    sold_count: 190,
    badges: ['جدید'],
    image: '/images/products/accessory.svg',
    short_desc: 'ست کامل ابزار، دستمال میکروفایبر و پولیش بدنه.',
    description:
      'کیت مراقبت اتو درایو شامل ۲۴ قطعه ابزار دستی، دستمال میکروفایبر، شامپو بدنه و واکس محافظ است. کیف حمل مقاوم در برابر آب.',
    specs: [
      { label: 'تعداد قطعات', value: '۲۴ عدد' },
      { label: 'جنس ابزار', value: 'فولاد کروم وانادیوم' },
      { label: 'کیف حمل', value: 'دارد' },
    ],
    compat: [['BMW', '320i'], ['Toyota', 'Corolla'], ['Peugeot', '206']],
  },
  {
    slug: 'brembo-xtra-brake-disc-rear',
    name: 'دیسک ترمز برمبو سری Xtra عقب',
    sku: 'BRM-XT-2457',
    brand: 'brembo',
    category: 'brakes',
    price: 3950000,
    compare_price: 4800000,
    stock: 0,
    rating: 4.7,
    review_count: 289,
    sold_count: 112,
    badges: [],
    image: '/images/products/disc.jpg',
    short_desc: 'دیسک عقب سوراخ‌دار با پایداری حرارتی بالا.',
    description:
      'دیسک ترمز عقب برمبو سری Xtra با همان فناوری سری جلو، تعادل ترمز و پایداری در مسیرهای طولانی را بهبود می‌دهد.',
    specs: [
      { label: 'قطر دیسک', value: '۳۰۰ میلی‌متر' },
      { label: 'ضخامت', value: '۲۰ میلی‌متر' },
      { label: 'محل نصب', value: 'محور عقب' },
      { label: 'گارانتی', value: '۱۸ ماه' },
    ],
    compat: [['BMW', '320i'], ['Mercedes-Benz', 'C200'], ['Toyota', 'Camry']],
  },
];

const reviewSeeds = [
  ['brembo-xtra-brake-disc-front', 'امیر رضایی', 5, 'کیفیت فوق‌العاده', 'بعد از نصب تفاوت ترمزگیری کاملاً حس می‌شود. بسته‌بندی هم سالم رسید.', 6],
  ['brembo-xtra-brake-disc-front', 'سارا محمدی', 5, 'اصل و با گارانتی', 'کد اصالت را استعلام کردم، تأیید شد. نصب در تعمیرگاه بدون مشکل انجام شد.', 14],
  ['brembo-front-brake-pads', 'محمد کریمی', 4, 'بی‌صدا و نرم', 'گرد و غبار رینگ خیلی کمتر شده. فقط قیمت کمی بالاست.', 9],
  ['kn-air-filter-33-2456', 'حسین نوری', 5, 'بهترین فیلتر', 'شست‌وشو راحت است و صدای موتور کمی بهتر شد.', 21],
  ['bilstein-b6-shock-absorber', 'نگار احمدی', 5, 'سواری متحول شد', 'جاده‌های ناهموار کاملاً محسوس بهتر شد. ارزش خرید دارد.', 3],
  ['philips-led-h7-ultinon', 'علی صادقی', 4, 'نوردهی عالی', 'نور سفید و یکنواخت. نصبش نیم ساعت وقت گرفت.', 11],
  ['flowmaster-super-44-exhaust', 'رضا فرهادی', 4, 'صدای عمیق', 'دقیقاً همان صدایی که می‌خواستم، بدون لرزش اضافه.', 17],
  ['rtx-alloy-wheel-17', 'مریم حسینی', 5, 'سبک و شیک', 'وزنش کم است و ظاهر خودرو را کاملاً عوض کرد.', 5],
  ['ngk-iridium-spark-plug', 'بهنام قاسمی', 5, 'استارت سریع', 'مصرف سوخت کمی بهتر شد و موتور نرم‌تر کار می‌کند.', 8],
  ['castrol-edge-5w30-oil', 'فاطمه زارعی', 5, 'اصل', 'بارکد و هولوگرام سالم بود. ارسال سریع.', 2],
  ['bosch-s4-battery-74ah', 'کیوان مرادی', 4, 'راه‌اندازی قوی', 'در سرما هم بی‌مشکل استارت می‌زند.', 25],
  ['sachs-clutch-kit', 'سعید ابراهیمی', 4, 'کیت کامل', 'همه قطعات داخل جعبه بود و کلاچ نرم گرفته می‌شود.', 30],
];

const coupons = [
  { code: 'WELCOME10', type: 'percent', value: 10, min_subtotal: 2000000, max_discount: 1500000, usage_limit: 500 },
  { code: 'AUTODRIVE15', type: 'percent', value: 15, min_subtotal: 5000000, max_discount: 3000000, usage_limit: 200 },
  { code: 'FREESHIP50', type: 'fixed', value: 500000, min_subtotal: 3000000, max_discount: null, usage_limit: 100 },
];

const settings = {
  store_name: 'اتو درایو',
  store_name_en: 'AUTO DRIVE',
  tagline: 'عملکرد بهتر، رانندگی بهتر',
  phone: '۰۲۱-۹۱۰۰۲۲۳۳',
  mobile: '۰۹۱۲۳۴۵۶۷۸۹',
  email: 'support@autodrive.ir',
  address: 'تهران، بزرگراه شهید همت، مجتمع تجاری خودرو، پلاک ۱۲',
  work_hours: 'شنبه تا پنجشنبه ۹ تا ۱۸',
  free_shipping_threshold: 5000000,
  shipping_cost: 45000,
  express_shipping_cost: 120000,
  instagram: 'https://instagram.com/autodrive',
  telegram: 'https://t.me/autodrive',
  whatsapp: 'https://wa.me/989123456789',
  announcement: [
    'ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان',
    'تخفیف ویژه اولین خرید با کد WELCOME10',
    'ضمانت بازگشت کالا تا ۳۰ روز',
  ],
};

const banners = [
  {
    title: 'پیشنهاد محدود زمانی',
    subtitle: 'تا ۱۸٪ تخفیف',
    text: 'روی قطعات عملکردی منتخب',
    image: '/images/banner-brakes.jpg',
    cta_label: 'همین حالا خرید کنید',
    cta_link: '/shop?discounted=1',
    position: 'promo',
    sort_order: 1,
  },
  {
    title: 'برندهای برتر، کیفیت تضمین‌شده',
    subtitle: 'قطعاتی که عملکرد خودرو را افزایش می‌دهند.',
    text: 'بیش از ۲۰ برند معتبر جهانی در یک فروشگاه',
    image: '/images/banner-brands.jpg',
    cta_label: 'مشاهده بیشتر',
    cta_link: '/brands',
    position: 'promo',
    sort_order: 2,
  },
];

async function seed() {
  await waitForDb();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // --- users -------------------------------------------------------------
    const users = [
      { first: 'مدیر', last: 'اتو درایو', email: 'admin@autodrive.ir', pass: 'Admin@12345', role: 'admin', phone: '09120000000' },
      { first: 'کاربر', last: 'نمونه', email: 'user@autodrive.ir', pass: 'User@12345', role: 'customer', phone: '09121111111' },
    ];
    for (const u of users) {
      const hash = await bcrypt.hash(u.pass, 10);
      await client.query(
        `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO NOTHING`,
        [u.first, u.last, u.email, u.phone, hash, u.role]
      );
    }

    const { rows: existing } = await client.query('SELECT count(*)::int AS n FROM products');
    if (existing[0].n > 0) {
      await client.query('COMMIT');
      console.log('[seed] catalogue already present, skipping');
      return;
    }

    // --- categories --------------------------------------------------------
    const catIds = {};
    for (let i = 0; i < categories.length; i++) {
      const c = categories[i];
      const { rows } = await client.query(
        `INSERT INTO categories (slug, name, description, image, sort_order)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [c.slug, c.name, c.description, c.image, i + 1]
      );
      catIds[c.slug] = rows[0].id;
    }

    // --- brands ------------------------------------------------------------
    const brandIds = {};
    for (const b of brands) {
      const { rows } = await client.query(
        `INSERT INTO brands (slug, name, description, country, logo_text)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [b.slug, b.name, b.description, b.country, b.name]
      );
      brandIds[b.slug] = rows[0].id;
    }

    // --- vehicles ----------------------------------------------------------
    const vehicleIds = {};
    for (const v of vehicles) {
      const { rows } = await client.query(
        `INSERT INTO vehicles (make, model, year_from, year_to) VALUES ($1, $2, $3, $4) RETURNING id`,
        [v.make, v.model, v.year_from, v.year_to]
      );
      vehicleIds[`${v.make}|${v.model}`] = rows[0].id;
    }

    // --- products ----------------------------------------------------------
    const productIds = {};
    for (const p of products) {
      const { rows } = await client.query(
        `INSERT INTO products
           (slug, name, sku, brand_id, category_id, price, compare_price, stock, rating,
            review_count, image, gallery, short_desc, description, specs, badges, is_featured, sold_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         RETURNING id`,
        [
          p.slug, p.name, p.sku, brandIds[p.brand], catIds[p.category], p.price,
          p.compare_price ?? null, p.stock, p.rating, p.review_count, p.image,
          JSON.stringify([p.image]), p.short_desc, p.description,
          JSON.stringify(p.specs), JSON.stringify(p.badges ?? []), !!p.is_featured,
          p.sold_count ?? 0,
        ]
      );
      const id = rows[0].id;
      productIds[p.slug] = id;
      for (const [make, model] of p.compat ?? []) {
        const vid = vehicleIds[`${make}|${model}`];
        if (vid) {
          await client.query(
            'INSERT INTO product_vehicles (product_id, vehicle_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [id, vid]
          );
        }
      }
    }

    // --- reviews -----------------------------------------------------------
    for (const [slug, author, rating, title, comment, daysAgo] of reviewSeeds) {
      await client.query(
        `INSERT INTO reviews (product_id, author_name, rating, title, comment, status, created_at)
         VALUES ($1, $2, $3, $4, $5, 'approved', now() - ($6 || ' days')::interval)`,
        [productIds[slug], author, rating, title, comment, String(daysAgo)]
      );
    }

    // --- coupons / banners / settings --------------------------------------
    for (const c of coupons) {
      await client.query(
        `INSERT INTO coupons (code, type, value, min_subtotal, max_discount, usage_limit)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (code) DO NOTHING`,
        [c.code, c.type, c.value, c.min_subtotal, c.max_discount, c.usage_limit]
      );
    }
    for (const b of banners) {
      await client.query(
        `INSERT INTO banners (title, subtitle, text, image, cta_label, cta_link, position, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [b.title, b.subtitle, b.text, b.image, b.cta_label, b.cta_link, b.position, b.sort_order]
      );
    }
    for (const [key, value] of Object.entries(settings)) {
      await client.query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2',
        [key, JSON.stringify(value)]
      );
    }

    // --- demo orders so the admin dashboard has real data ------------------
    const { rows: custRows } = await client.query("SELECT id FROM users WHERE email = 'user@autodrive.ir'");
    const customerId = custRows[0].id;
    const demoOrders = [
      { days: 1, items: [['brembo-xtra-brake-disc-front', 1], ['brembo-front-brake-pads', 1]], status: 'pending', payment: 'unpaid' },
      { days: 3, items: [['ngk-iridium-spark-plug', 4]], status: 'processing', payment: 'paid' },
      { days: 6, items: [['castrol-edge-5w30-oil', 2], ['kn-air-filter-33-2456', 1]], status: 'shipped', payment: 'paid' },
      { days: 9, items: [['rtx-alloy-wheel-17', 1]], status: 'delivered', payment: 'paid' },
      { days: 12, items: [['philips-led-h7-ultinon', 2]], status: 'delivered', payment: 'paid' },
      { days: 16, items: [['bosch-s4-battery-74ah', 1]], status: 'cancelled', payment: 'refunded' },
      { days: 21, items: [['bilstein-b6-shock-absorber', 2]], status: 'delivered', payment: 'paid' },
      { days: 26, items: [['sachs-clutch-kit', 1], ['ngk-iridium-spark-plug', 4]], status: 'delivered', payment: 'paid' },
    ];
    for (let i = 0; i < demoOrders.length; i++) {
      const o = demoOrders[i];
      let subtotal = 0;
      const lines = [];
      for (const [slug, qty] of o.items) {
        const p = products.find((x) => x.slug === slug);
        subtotal += p.price * qty;
        lines.push({ ...p, qty });
      }
      const shipping = subtotal >= 5000000 ? 0 : 45000;
      const total = subtotal + shipping;
      const number = `AD-${String(14030000 + i)}`;
      const { rows } = await client.query(
        `INSERT INTO orders (order_number, user_id, first_name, last_name, phone, email, province, city,
           address, postal_code, shipping_method, shipping_cost, payment_method, payment_status,
           subtotal, discount, total, status, tracking_code, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
           now() - ($20 || ' days')::interval, now() - ($20 || ' days')::interval)
         RETURNING id`,
        [
          number, customerId, 'کاربر', 'نمونه', '09121111111', 'user@autodrive.ir',
          'تهران', 'تهران', 'خیابان ولیعصر، کوچه بهار، پلاک ۱۰', '1234567890',
          'standard', shipping, 'online', o.payment, subtotal, 0, total, o.status,
          o.status === 'shipped' || o.status === 'delivered' ? 'IR' + (1000000 + i * 7919) : null,
          String(o.days),
        ]
      );
      for (const l of lines) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, name, sku, image, price, quantity)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [rows[0].id, productIds[l.slug], l.name, l.sku, l.image, l.price, l.qty]
        );
      }
    }

    await client.query('COMMIT');
    console.log('[seed] catalogue, brands, vehicles, reviews and demo orders created');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

await seed();
