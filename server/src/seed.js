import { pool, q } from './db.js';
import { hashPassword } from './auth.js';
import { defaultContent } from './defaults.js';

const categories = [
  { slug: 'men', title: 'مردانه', image: '/images/cat-men.jpg', sort: 1 },
  { slug: 'women', title: 'زنانه', image: '/images/cat-women.jpg', sort: 2 },
  { slug: 'kids', title: 'کودکانه', image: '/images/cat-kids.jpg', sort: 3 },
  { slug: 'running', title: 'دویدن', image: '/images/cat-running.jpg', sort: 4 },
  { slug: 'casual', title: 'روزمره', image: '/images/cat-casual.jpg', sort: 5 },
  { slug: 'sandals', title: 'صندل و دمپایی', image: '/images/cat-sandals.jpg', sort: 6 },
];

const brands = [
  { slug: 'nike', name: 'Nike', sort: 1 },
  { slug: 'adidas', name: 'Adidas', sort: 2 },
  { slug: 'new-balance', name: 'New Balance', sort: 3 },
  { slug: 'jordan', name: 'Jordan', sort: 4 },
  { slug: 'converse', name: 'Converse', sort: 5 },
  { slug: 'puma', name: 'Puma', sort: 6 },
  { slug: 'reebok', name: 'Reebok', sort: 7 },
  { slug: 'asics', name: 'Asics', sort: 8 },
  { slug: 'stride', name: 'Stride', sort: 9 },
];

const img = (n) => `/images/sneaker-${String(n).padStart(2, '0')}.jpg`;

const adultSizes = ['۳۹', '۴۰', '۴۱', '۴۲', '۴۳', '۴۴', '۴۵'];
const kidSizes = ['۲۸', '۲۹', '۳۰', '۳۱', '۳۲', '۳۳', '۳۴'];

const products = [
  {
    slug: 'air-motion-x',
    name: 'ایر موشن X',
    brand: 'stride',
    category: 'men',
    price: 5900000,
    compare: 6900000,
    rating: 4.9,
    reviews: 214,
    sold: 820,
    flags: { featured: true, bestseller: true, isNew: true },
    material: 'مش تنفسی و چرم طبیعی',
    description:
      'ایر موشن X ترکیبی از فناوری کف‌بندی نسل جدید و طراحی مینیمال است. فوم بازگشتی دوگانه، فشار هر قدم را جذب می‌کند و رویه مش تنفسی، پا را در طول روز خنک نگه می‌دارد.',
    images: [1, 2, 3],
    colors: [
      { name: 'سفید', hex: '#F5F5F2' },
      { name: 'مشکی', hex: '#141414' },
      { name: 'لیمویی', hex: '#A5C900' },
    ],
  },
  {
    slug: 'nike-air-force-1',
    name: 'نایک ایر فورس ۱',
    brand: 'nike',
    category: 'men',
    price: 4890000,
    compare: 5600000,
    rating: 4.8,
    reviews: 186,
    sold: 640,
    flags: { bestseller: true, featured: true },
    material: 'چرم طبیعی',
    description:
      'آیکون همیشگی خیابان. ایر فورس ۱ با رویه چرم تمام‌دانه و زیره ایر، تعادل بی‌نظیری از دوام و راحتی ارائه می‌دهد؛ کفشی که با هر استایلی هماهنگ می‌شود.',
    images: [4, 5],
    colors: [
      { name: 'سفید', hex: '#FFFFFF' },
      { name: 'مشکی', hex: '#111111' },
    ],
  },
  {
    slug: 'new-balance-530',
    name: 'نیوبالانس ۵۳۰',
    brand: 'new-balance',
    category: 'casual',
    price: 5240000,
    compare: 5800000,
    rating: 4.7,
    reviews: 142,
    sold: 512,
    flags: { bestseller: true },
    material: 'مش و جیر',
    description:
      '۵۳۰ با ترکیب مش و جیر و کفی نرم ABZORB، یکی از راحت‌ترین کفش‌های روزمره است. طراحی رترو-اسپرت آن با شلوار جین و کتان عالی می‌نشیند.',
    images: [6, 7],
    colors: [
      { name: 'خاکستری', hex: '#B8B8B3' },
      { name: 'کرم', hex: '#E7E0D3' },
      { name: 'مشکی', hex: '#171717' },
    ],
  },
  {
    slug: 'jordan-retro-1-high',
    name: 'جردن رترو ۱ های',
    brand: 'jordan',
    category: 'men',
    price: 6950000,
    compare: 7900000,
    rating: 4.9,
    reviews: 231,
    sold: 470,
    flags: { bestseller: true, isNew: true },
    material: 'چرم طبیعی',
    description:
      'افسانه‌ای که هرگز قدیمی نمی‌شود. جردن ۱ های با چرم پریمیوم، جزئیات دوخته‌شده و زیره رابر مقاوم، انتخاب اول کلکسیونرها است.',
    images: [8, 9],
    colors: [
      { name: 'قرمز', hex: '#C0392B' },
      { name: 'مشکی', hex: '#0F0F0F' },
    ],
  },
  {
    slug: 'adidas-campus',
    name: 'آدیداس کامپس',
    brand: 'adidas',
    category: 'men',
    price: 3650000,
    compare: null,
    rating: 4.6,
    reviews: 98,
    sold: 388,
    flags: { bestseller: true },
    material: 'جیر',
    description:
      'کامپس با رویه جیر نرم و سه‌خط کلاسیک، کفشی کم‌حجم و مینیمال است که برای استایل روزمره طراحی شده.',
    images: [10, 11],
    colors: [
      { name: 'مشکی', hex: '#101010' },
      { name: 'سفید', hex: '#FAFAF7' },
    ],
  },
  {
    slug: 'converse-chuck-70-high',
    name: 'کانورس چاک ۷۰ های',
    brand: 'converse',
    category: 'casual',
    price: 2890000,
    compare: 3300000,
    rating: 4.5,
    reviews: 76,
    sold: 340,
    flags: { bestseller: true },
    material: 'پارچه کنواس',
    description:
      'چاک ۷۰ با پارچه ضخیم‌تر، کفی ضربه‌گیر و نوک لاستیکی برجسته، نسخه پریمیوم‌تر کفش کلاسیک کانواس است.',
    images: [12, 13],
    colors: [
      { name: 'مشکی', hex: '#161616' },
      { name: 'سفید', hex: '#FFFFFF' },
    ],
  },
  {
    slug: 'nike-dunk-low',
    name: 'نایک دانک لو',
    brand: 'nike',
    category: 'women',
    price: 5950000,
    compare: 6400000,
    rating: 4.8,
    reviews: 165,
    sold: 430,
    flags: { bestseller: true },
    material: 'چرم مصنوعی',
    description:
      'دانک لو با پنل‌های رنگی و فرم کم‌ارتفاع، از زمین بسکتبال به خیابان آمده است. سبک، مقاوم و بی‌نهایت قابل ست‌کردن.',
    images: [14, 1],
    colors: [
      { name: 'سفید', hex: '#F7F7F4' },
      { name: 'صورتی', hex: '#E8A0B4' },
      { name: 'مشکی', hex: '#131313' },
    ],
  },
  {
    slug: 'adidas-ultraboost-light',
    name: 'آدیداس اولترابوست لایت',
    brand: 'adidas',
    category: 'running',
    price: 4450000,
    compare: 5100000,
    rating: 4.7,
    reviews: 121,
    sold: 298,
    flags: { isNew: true },
    material: 'مش مهندسی‌شده',
    description:
      'اولترابوست لایت با فوم Light BOOST، بازگشت انرژی بالا و رویه پارچه‌ای یکپارچه، برای دویدن‌های طولانی و پیاده‌روی شهری ایده‌آل است.',
    images: [2, 6],
    colors: [
      { name: 'سفید', hex: '#F2F2EF' },
      { name: 'آبی', hex: '#2D6CDF' },
    ],
  },
  {
    slug: 'nike-air-max-90',
    name: 'نایک ایر مکس ۹۰',
    brand: 'nike',
    category: 'men',
    price: 6200000,
    compare: 6900000,
    rating: 4.6,
    reviews: 87,
    sold: 260,
    flags: {},
    material: 'مش و چرم',
    description:
      'ایر مکس ۹۰ نماد طراحی دهه ۹۰ است؛ پنجره ایر بزرگ، خطوط لایه‌ای و راحتی روزانه. کفشی که تاریخ طراحی ورزشی را روی پا حمل می‌کند.',
    images: [3, 9],
    colors: [
      { name: 'خاکستری', hex: '#A7A7A2' },
      { name: 'مشکی', hex: '#151515' },
    ],
  },
  {
    slug: 'puma-rs-x',
    name: 'پوما RS-X',
    brand: 'puma',
    category: 'casual',
    price: 3980000,
    compare: 4600000,
    rating: 4.4,
    reviews: 64,
    sold: 210,
    flags: { isNew: true },
    material: 'مش و چرم مصنوعی',
    description:
      'RS-X با فرم حجیم و ترکیب رنگ جسورانه، برای کسانی است که می‌خواهند در استایل روزمره دیده شوند. کفی RS برای جذب ضربه طراحی شده.',
    images: [11, 4],
    colors: [
      { name: 'سفید', hex: '#F6F6F3' },
      { name: 'لیمویی', hex: '#A5C900' },
    ],
  },
  {
    slug: 'reebok-club-c-85',
    name: 'ریباک کلاب C ۸۵',
    brand: 'reebok',
    category: 'women',
    price: 3290000,
    compare: 3800000,
    rating: 4.5,
    reviews: 52,
    sold: 184,
    flags: {},
    material: 'چرم طبیعی',
    description:
      'کلاب C ۸۵ کفشی مینیمال با رویه چرم نرم و زیره گازدار است. طراحی کلاسیک آن با هر استایلی، از کتان تا پیراهن، هماهنگ می‌شود.',
    images: [5, 12],
    colors: [
      { name: 'سفید', hex: '#FFFFFF' },
      { name: 'کرم', hex: '#E9E2D6' },
    ],
  },
  {
    slug: 'asics-gel-5',
    name: 'اسایکس گل ۵',
    brand: 'asics',
    category: 'running',
    price: 4150000,
    compare: 4750000,
    rating: 4.6,
    reviews: 73,
    sold: 196,
    flags: {},
    material: 'مش تنفسی',
    description:
      'گل ۵ با فناوری GEL در پنجه و پاشنه، ضربه‌گیری نرم و پایداری خوبی برای دویدن روزانه فراهم می‌کند.',
    images: [7, 13],
    colors: [
      { name: 'آبی', hex: '#2D6CDF' },
      { name: 'مشکی', hex: '#121212' },
    ],
  },
  {
    slug: 'new-balance-9060',
    name: 'نیوبالانس ۹۰۶۰',
    brand: 'new-balance',
    category: 'women',
    price: 5780000,
    compare: 6300000,
    rating: 4.7,
    reviews: 96,
    sold: 240,
    flags: { isNew: true },
    material: 'مش و جیر',
    description:
      '۹۰۶۰ ترکیبی از المان‌های رترو و فرم‌های حجیم امروزی است. زیره ضخیم و رویه لایه‌ای، راحتی و استایل را همزمان می‌دهد.',
    images: [8, 14],
    colors: [
      { name: 'کرم', hex: '#E6E0D4' },
      { name: 'خاکستری', hex: '#A9A9A4' },
    ],
  },
  {
    slug: 'jordan-1-mid',
    name: 'جردن ۱ مید',
    brand: 'jordan',
    category: 'men',
    price: 6400000,
    compare: 7100000,
    rating: 4.7,
    reviews: 118,
    sold: 205,
    flags: {},
    material: 'چرم طبیعی',
    description:
      'نسخه مید جردن ۱ با فرم ساق کوتاه‌تر و همان زبان آیکونیک، برای استفاده روزمره راحت‌تر و سبک‌تر است.',
    images: [9, 10],
    colors: [
      { name: 'مشکی', hex: '#111111' },
      { name: 'قرمز', hex: '#B93B33' },
    ],
  },
  {
    slug: 'adidas-samba-og',
    name: 'آدیداس سامبا OG',
    brand: 'adidas',
    category: 'casual',
    price: 4690000,
    compare: 5200000,
    rating: 4.8,
    reviews: 157,
    sold: 366,
    flags: { featured: true },
    material: 'چرم طبیعی',
    description:
      'سامبا از زمین فوتسال به خیابان رسیده و امروز یکی از پرطرفدارترین کفش‌های روزمره است. رویه چرم نرم، زیره لاستیکی و فرم باریک.',
    images: [10, 2],
    colors: [
      { name: 'مشکی', hex: '#101010' },
      { name: 'سفید', hex: '#F8F8F5' },
    ],
  },
  {
    slug: 'converse-run-star',
    name: 'کانورس ران استار',
    brand: 'converse',
    category: 'kids',
    price: 2190000,
    compare: 2600000,
    rating: 4.4,
    reviews: 41,
    sold: 158,
    flags: {},
    material: 'پارچه',
    description:
      'ران استار برای بچه‌های پرانرژی؛ سبک، انعطاف‌پذیر و مقاوم در برابر بازی روزانه.',
    images: [12, 5],
    colors: [
      { name: 'سفید', hex: '#FFFFFF' },
      { name: 'آبی', hex: '#3F7BE0' },
    ],
    kids: true,
  },
  {
    slug: 'nike-pegasus-41',
    name: 'نایک پگاسوس ۴۱',
    brand: 'nike',
    category: 'running',
    price: 5350000,
    compare: 5900000,
    rating: 4.8,
    reviews: 189,
    sold: 412,
    flags: { bestseller: true },
    material: 'مش تنفسی',
    description:
      'پگاسوس ۴۱ کفش تمرینی همه‌کاره است؛ فوم ReactX نرم، رویه سبک و پایداری قابل اعتماد برای دویدن‌های روزانه.',
    images: [13, 3],
    colors: [
      { name: 'مشکی', hex: '#161616' },
      { name: 'لیمویی', hex: '#A5C900' },
    ],
  },
  {
    slug: 'adidas-adizero',
    name: 'آدیداس آدیزر',
    brand: 'adidas',
    category: 'running',
    price: 4890000,
    compare: null,
    rating: 4.5,
    reviews: 58,
    sold: 132,
    flags: {},
    material: 'مش مهندسی‌شده',
    description:
      'آدیزر برای تمرین‌های سریع طراحی شده؛ پلتفرم سبک، انتقال انرژی روان و رویه بسیار تنفس‌پذیر.',
    images: [6, 11],
    colors: [
      { name: 'سفید', hex: '#F4F4F1' },
      { name: 'خاکستری', hex: '#A3A39E' },
    ],
  },
  {
    slug: 'adidas-adilette',
    name: 'صندل آدیداس آدیلیت',
    brand: 'adidas',
    category: 'sandals',
    price: 1890000,
    compare: 2300000,
    rating: 4.3,
    reviews: 34,
    sold: 210,
    flags: { isNew: true },
    material: 'لاستیک و فوم',
    description:
      'آدیلیت برای روزهای گرم ساخته شده؛ بندهای نرم، کفی قالبی و زیره ضدلغزش برای استخر، ساحل و پیاده‌روی شهری.',
    images: [21, 16],
    colors: [
      { name: 'مشکی', hex: '#111111' },
      { name: 'سفید', hex: '#FAFAF7' },
    ],
    sandal: true,
  },
  {
    slug: 'nike-team-rivo',
    name: 'نایک تیم ریو',
    brand: 'nike',
    category: 'kids',
    price: 2450000,
    compare: 2900000,
    rating: 4.5,
    reviews: 27,
    sold: 96,
    flags: {},
    material: 'مش و چرم مصنوعی',
    description:
      'کفش سبک و راحت برای بچه‌های مدرسه‌ای؛ بند ساده، رویه مقاوم و کفی نرم برای ساعت‌های طولانی بازی.',
    images: [1, 12],
    colors: [
      { name: 'مشکی', hex: '#151515' },
      { name: 'قرمز', hex: '#C0392B' },
    ],
    kids: true,
  },
  {
    slug: 'puma-kids-flex',
    name: 'پوما کیدز فلکس',
    brand: 'puma',
    category: 'kids',
    price: 2090000,
    compare: null,
    rating: 4.3,
    reviews: 22,
    sold: 88,
    flags: {},
    material: 'پارچه',
    description:
      'انعطاف‌پذیر و سبک، با بند کشی برای پوشیدن سریع؛ همراه همیشگی روزهای بازی.',
    images: [4, 13],
    colors: [
      { name: 'خاکستری', hex: '#ACACA7' },
      { name: 'لیمویی', hex: '#A5C900' },
    ],
    kids: true,
  },
];

const reviewSamples = [
  { author: 'سارا محمدی', rating: 5, body: 'کیفیت ساخت واقعاً بالاست، سایز دقیقاً استاندارد بود و ارسال سریع انجام شد.' },
  { author: 'امیر رضایی', rating: 5, body: 'بعد از دو هفته استفاده روزانه هیچ تغییری در فرم کفش ایجاد نشده. پیشنهاد می‌کنم.' },
  { author: 'نیلوفر کریمی', rating: 4, body: 'رنگ و ظاهرش خیلی شیکه. فقط کمی باریک‌تر از حد معمول بود، یک سایز بزرگ‌تر بگیرید.' },
];

export async function seed() {
  // settings (only fill missing keys so admin edits survive restarts)
  for (const [key, value] of Object.entries(defaultContent)) {
    await q(
      'insert into site_settings (key, value) values ($1, $2) on conflict (key) do nothing',
      [key, JSON.stringify(value)]
    );
  }

  // users
  const users = [
    { name: 'مدیر استراید', email: 'admin@stride.dev', phone: '۰۹۱۲۰۰۰۰۰۰۱', role: 'admin', pass: 'Stride@2026' },
    { name: 'سارا محمدی', email: 'sara@stride.dev', phone: '۰۹۱۲۰۰۰۰۰۰۲', role: 'customer', pass: 'Stride@2026' },
    { name: 'امیر رضایی', email: 'amir@stride.dev', phone: '۰۹۱۲۰۰۰۰۰۰۳', role: 'customer', pass: 'Stride@2026' },
  ];
  for (const u of users) {
    const exists = await q('select 1 from users where email = $1', [u.email]);
    if (exists.rowCount === 0) {
      await q(
        'insert into users (name, email, phone, password_hash, role) values ($1,$2,$3,$4,$5)',
        [u.name, u.email, u.phone, await hashPassword(u.pass), u.role]
      );
    }
  }

  const catCount = await q('select count(*)::int as c from categories');
  if (catCount.rows[0].c === 0) {
    for (const c of categories) {
      await q('insert into categories (slug, title, image, sort_order) values ($1,$2,$3,$4)', [
        c.slug,
        c.title,
        c.image,
        c.sort,
      ]);
    }
  }

  const brandCount = await q('select count(*)::int as c from brands');
  if (brandCount.rows[0].c === 0) {
    for (const b of brands) {
      await q('insert into brands (slug, name, sort_order) values ($1,$2,$3)', [b.slug, b.name, b.sort]);
    }
  }

  const couponCount = await q('select count(*)::int as c from coupons');
  if (couponCount.rows[0].c === 0) {
    await q(
      `insert into coupons (code, kind, value, min_subtotal) values
        ('KICK10','percent',10,0),
        ('STRIDE20','percent',20,5000000),
        ('WELCOME500','fixed',500000,3000000)`
    );
  }

  const productCount = await q('select count(*)::int as c from products');
  if (productCount.rows[0].c > 0) {
    await seedDemoCustomer();
    return;
  }

  const cats = (await q('select id, slug from categories')).rows;
  const brs = (await q('select id, slug from brands')).rows;
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  const brandId = Object.fromEntries(brs.map((b) => [b.slug, b.id]));

  let dayOffset = 0;
  for (const p of products) {
    const { rows } = await q(
      `insert into products
        (slug, name, brand_id, category_id, description, material, price, compare_price,
         rating, review_count, sold, is_new, is_bestseller, is_featured, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14, now() - ($15 || ' days')::interval)
       returning id`,
      [
        p.slug,
        p.name,
        brandId[p.brand],
        catId[p.category],
        p.description,
        p.material,
        p.price,
        p.compare,
        p.rating,
        p.reviews,
        p.sold,
        Boolean(p.flags.isNew),
        Boolean(p.flags.bestseller),
        Boolean(p.flags.featured),
        String(dayOffset++),
      ]
    );
    const id = rows[0].id;

    let order = 0;
    for (const n of p.images) {
      await q('insert into product_images (product_id, url, sort_order) values ($1,$2,$3)', [
        id,
        img(n),
        order++,
      ]);
    }
    for (const c of p.colors) {
      await q('insert into product_colors (product_id, name, hex) values ($1,$2,$3)', [
        id,
        c.name,
        c.hex,
      ]);
    }
    const sizes = p.kids ? kidSizes : p.sandal ? ['۳۹', '۴۰', '۴۱', '۴۲', '۴۳', '۴۴'] : adultSizes;
    for (let i = 0; i < sizes.length; i += 1) {
      const stock = i === sizes.length - 1 ? 0 : 4 + ((i * 3 + id) % 12);
      await q('insert into product_sizes (product_id, size, stock) values ($1,$2,$3)', [
        id,
        sizes[i],
        stock,
      ]);
    }
    for (const r of reviewSamples) {
      await q('insert into reviews (product_id, author, rating, body) values ($1,$2,$3,$4)', [
        id,
        r.author,
        r.rating,
        r.body,
      ]);
    }
  }

  await seedDemoCustomer();
}

/**
 * Demo customer data (address, wishlist item, one past order).
 * Idempotent: each block only runs when the customer has nothing yet.
 */
async function seedDemoCustomer() {
  const sara = (await q("select id from users where email = 'sara@stride.dev'")).rows[0];
  if (!sara) return;

  const addressCount = await q('select count(*)::int as c from addresses where user_id = $1', [sara.id]);
  if (addressCount.rows[0].c === 0) {
    await q(
      `insert into addresses (user_id, label, full_name, phone, province, city, address, postal_code, is_default)
       values ($1,'خانه','سارا محمدی','۰۹۱۲۰۰۰۰۰۰۲','تهران','تهران','خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳','۱۹۶۸۷۴۳۲۱۱',true)`,
      [sara.id]
    );
  }

  const fav = (await q("select * from products where slug = 'nike-air-force-1'")).rows[0];
  if (!fav) return;

  await q('insert into wishlists (user_id, product_id) values ($1,$2) on conflict do nothing', [sara.id, fav.id]);

  const orderCount = await q('select count(*)::int as c from orders where user_id = $1', [sara.id]);
  if (orderCount.rows[0].c > 0) return;

  const orderRows = await q(
    `insert into orders (number, user_id, status, payment_status, payment_method, full_name, phone, email,
      province, city, address, postal_code, delivery_method, subtotal, discount, shipping, total, tracking_code, created_at)
     values ($1,$2,'delivered','paid','demo','سارا محمدی','۰۹۱۲۰۰۰۰۰۰۲','sara@stride.dev','تهران','تهران',
      'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳','۱۹۶۸۷۴۳۲۱۱','standard',4890000,0,0,4890000,'IR-۴۵۲۱۹۸۷', now() - interval '12 days')
     returning id`,
    [`ST-${1001}`, sara.id]
  );
  await q(
    `insert into order_items (order_id, product_id, name, brand, image, size, color, qty, unit_price)
     values ($1,$2,$3,'Nike','/images/sneaker-04.jpg','۴۲','سفید',1,$4)`,
    [orderRows.rows[0].id, fav.id, fav.name, fav.price]
  );
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  seed()
    .then(() => {
      console.log('[db] seed complete');
      return pool.end();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
