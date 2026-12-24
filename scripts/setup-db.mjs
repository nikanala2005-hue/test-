import pg from 'pg';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ?? 'postgres://shop:shop_dev_password@localhost:5432/shop';

const categories = [
  { slug: 'sneakers', name: 'کتانی و اسنیکر', image: '/images/shoe-nike-af1-white.jpg', sort: 1 },
  { slug: 'sport', name: 'کفش ورزشی', image: '/images/shoe-nike-zoom-green.jpg', sort: 2 },
  { slug: 'casual', name: 'کفش اسپرت', image: '/images/shoe-leather-dress.jpg', sort: 3 },
  { slug: 'kids', name: 'کفش بچگانه', image: '/images/kids-nike-red.jpg', sort: 4 },
  { slug: 'slippers', name: 'دمپایی و صندل', image: '/images/shoe-sandal.jpg', sort: 5 },
  { slug: 'boots', name: 'بوت و نیم‌بوت', image: '/images/boot-leather.jpg', sort: 6 },
  { slug: 'handbag', name: 'کیف دستی', image: '/images/bag-orange.jpg', sort: 7 },
  { slug: 'leather', name: 'چرم طبیعی', image: '/images/bag-teal.jpg', sort: 8 },
];

const products = [
  {
    slug: 'nike-air-force-1',
    name: 'کتانی نایک ایر فورس ۱',
    brand: 'نایک',
    category: 'sneakers',
    price: 4290000,
    compare: 4990000,
    rating: 4.6,
    reviews: 210,
    image: '/images/shoe-nike-af1-white.jpg',
    badge: null,
    featured: true,
    description: 'طرح کلاسیک چرمی با زیره لاستیکی مقاوم؛ ست‌شدنی با هر استایل روزمره.',
  },
  {
    slug: 'nike-air-max-270',
    name: 'کتانی نایک ایر مکس ۲۷۰',
    brand: 'نایک',
    category: 'sneakers',
    price: 4850000,
    compare: 6200000,
    rating: 4.8,
    reviews: 124,
    image: '/images/shoe-nike-airmax-black.jpg',
    badge: 'پرفروش',
    featured: true,
    description: 'کوشن ایر در پاشنه، رویه مش تنفس‌پذیر و کفی نرم برای استفاده طولانی روزانه.',
  },
  {
    slug: 'jordan-1-retro',
    name: 'کتانی ایر جردن ۱ رترو',
    brand: 'نایک',
    category: 'sneakers',
    price: 6450000,
    compare: 7400000,
    rating: 4.9,
    reviews: 186,
    image: '/images/shoe-jordan-1.jpg',
    badge: 'جدید',
    featured: true,
    description: 'قالب رترو با چرم مرغوب و زیره چسبندگی بالا؛ مناسب استایل خیابانی.',
  },
  {
    slug: 'vans-classic',
    name: 'کتانی ونس کلاسیک',
    brand: 'ونس',
    category: 'sneakers',
    price: 3290000,
    compare: 3900000,
    rating: 4.5,
    reviews: 77,
    image: '/images/shoe-vans-classic.jpg',
    badge: null,
    featured: false,
    description: 'رویه کانواس، کفی لاستیکی نرم و دوخت مقاوم برای استفاده روزمره.',
  },
  {
    slug: 'kswiss-court',
    name: 'کتانی کسوییس کورت',
    brand: 'کسوییس',
    category: 'sneakers',
    price: 3150000,
    compare: 3800000,
    rating: 4.4,
    reviews: 41,
    image: '/images/shoe-kswiss.jpg',
    badge: null,
    featured: false,
    description: 'طراحی مینیمال با پنجه باریک و کفی نرم؛ مناسب استایل نیمه‌رسمی.',
  },
  {
    slug: 'nike-af1-brown',
    name: 'کتانی نایک ایر فورس قهوه‌ای',
    brand: 'نایک',
    category: 'sneakers',
    price: 4590000,
    compare: 5300000,
    rating: 4.7,
    reviews: 93,
    image: '/images/shoe-nike-af1-brown.jpg',
    badge: null,
    featured: false,
    description: 'چرم دانه‌دار با رنگ قهوه‌ای مات و آستر پارچه‌ای؛ ترکیب گرمی و سادگی.',
  },
  {
    slug: 'nike-zoom-run',
    name: 'کتانی دویدن نایک زوم',
    brand: 'نایک',
    category: 'sport',
    price: 5900000,
    compare: 6800000,
    rating: 4.9,
    reviews: 312,
    image: '/images/shoe-nike-zoom-green.jpg',
    badge: 'جدید',
    featured: true,
    description: 'یونیت زوم ایر در تمام طول کف پا و رویه بافته‌شده برای دویدن روزانه.',
  },
  {
    slug: 'nike-pegasus-white',
    name: 'کتانی دویدن نایک پگاسوس',
    brand: 'نایک',
    category: 'sport',
    price: 4980000,
    compare: 5900000,
    rating: 4.7,
    reviews: 140,
    image: '/images/shoe-white-sneaker.jpg',
    badge: null,
    featured: false,
    description: 'پنجه پهن‌تر، پاشنه پایدار و وزن سبک برای دویدن‌های طولانی.',
  },
  {
    slug: 'nike-sport-white',
    name: 'کتانی ورزشی نایک',
    brand: 'نایک',
    category: 'sport',
    price: 4390000,
    compare: 5100000,
    rating: 4.6,
    reviews: 118,
    image: '/images/shoe-nike-sport-white.jpg',
    badge: null,
    featured: false,
    description: 'کوشن سبک و رویه مش برای تمرین‌های روزانه و پیاده‌روی شهری.',
  },
  {
    slug: 'leather-dress-shoe',
    name: 'کفش چرم مجلسی',
    brand: 'چرم تبریز',
    category: 'casual',
    price: 3890000,
    compare: 4600000,
    rating: 4.6,
    reviews: 52,
    image: '/images/shoe-leather-dress.jpg',
    badge: null,
    featured: false,
    description: 'چرم طبیعی با دوخت گودیر و زیره چرمی؛ مناسب استایل رسمی.',
  },
  {
    slug: 'everyday-sneaker',
    name: 'کتانی روزمره شهری',
    brand: 'اکو',
    category: 'casual',
    price: 2890000,
    compare: 3400000,
    rating: 4.3,
    reviews: 46,
    image: '/images/shoe-multicolor.jpg',
    badge: null,
    featured: false,
    description: 'قالب سبک با کفی فوم و رویه تنفس‌پذیر؛ انتخاب راحت روزهای کاری.',
  },
  {
    slug: 'kids-nike-runner',
    name: 'کفش بچگانه نایک',
    brand: 'نایک',
    category: 'kids',
    price: 1890000,
    compare: 2300000,
    rating: 4.6,
    reviews: 63,
    image: '/images/kids-nike-red.jpg',
    badge: null,
    featured: true,
    description: 'بند کشی آسان برای کودک، زیره انعطاف‌پذیر و رویه سبک با تهویه مناسب.',
  },
  {
    slug: 'kids-slipon',
    name: 'کفش بچگانه بدون بند',
    brand: 'اکو',
    category: 'kids',
    price: 1450000,
    compare: 1750000,
    rating: 4.4,
    reviews: 31,
    image: '/images/kids-slipon-blue.jpg',
    badge: null,
    featured: false,
    description: 'پوشیدن بدون بند با کشسان کناری؛ مناسب کودکانی که خودشان کفش می‌پوشند.',
  },
  {
    slug: 'summer-sandal',
    name: 'صندل تابستانی',
    brand: 'بیرکنستاک',
    category: 'slippers',
    price: 1290000,
    compare: 1600000,
    rating: 4.4,
    reviews: 19,
    image: '/images/shoe-sandal.jpg',
    badge: null,
    featured: false,
    description: 'بندهای قابل تنظیم و زیره ضدآب؛ همراه همیشگی سفرهای تابستانی.',
  },
  {
    slug: 'leather-boot',
    name: 'بوت چرم طبیعی',
    brand: 'چرم تبریز',
    category: 'boots',
    price: 4650000,
    compare: 5500000,
    rating: 4.7,
    reviews: 44,
    image: '/images/boot-leather.jpg',
    badge: null,
    featured: true,
    description: 'چرم گاوی تمام‌دانه با دوخت گودیر؛ گرم، مقاوم و ماندگار برای سال‌ها.',
  },
  {
    slug: 'suede-ankle-boot',
    name: 'نیم‌بوت جیر',
    brand: 'اکو',
    category: 'boots',
    price: 3980000,
    compare: 4700000,
    rating: 4.5,
    reviews: 33,
    image: '/images/boot-suede.jpg',
    badge: null,
    featured: false,
    description: 'جیر مات با آستر خزدار سبک و زیپ کناری برای پوشیدن سریع.',
  },
  {
    slug: 'louis-vuitton-handbag',
    name: 'کیف دستی چرم زنانه',
    brand: 'لوئی ویتون',
    category: 'handbag',
    price: 7850000,
    compare: 9900000,
    rating: 4.9,
    reviews: 87,
    image: '/images/bag-orange.jpg',
    badge: 'لوکس',
    featured: true,
    description: 'چرم دانه‌دار با یراق طلایی و فضای داخلی پارچه‌ای؛ مناسب مهمانی و روزمره.',
  },
  {
    slug: 'gucci-shoulder-bag',
    name: 'کیف دوشی چرم',
    brand: 'گوچی',
    category: 'handbag',
    price: 6450000,
    compare: 7800000,
    rating: 4.8,
    reviews: 65,
    image: '/images/bag-black-quilted.jpg',
    badge: null,
    featured: false,
    description: 'بند زنجیری قابل تنظیم، قفل مغناطیسی و بدنه سبک؛ ترکیب سادگی و لوکس‌بودن.',
  },
  {
    slug: 'chanel-clutch',
    name: 'کیف کلاچ مجلسی',
    brand: 'شنل',
    category: 'handbag',
    price: 5200000,
    compare: 6100000,
    rating: 4.6,
    reviews: 29,
    image: '/images/bag-red.jpg',
    badge: null,
    featured: true,
    description: 'کیف کوچک با دوخت دستی و زنجیر فلزی؛ مکمل استایل شب.',
  },
  {
    slug: 'handmade-leather-bag',
    name: 'کیف چرم دست‌دوز',
    brand: 'چرم تبریز',
    category: 'leather',
    price: 4350000,
    compare: 5000000,
    rating: 4.7,
    reviews: 52,
    image: '/images/bag-teal.jpg',
    badge: null,
    featured: false,
    description: 'چرم طبیعی رنگ‌شده دستی با آستر جیبی؛ هر قطعه منحصربه‌فرد است.',
  },
  {
    slug: 'leather-backpack',
    name: 'کیف کوله پشتی چرم',
    brand: 'چرم مشهد',
    category: 'leather',
    price: 3290000,
    compare: 3900000,
    rating: 4.4,
    reviews: 39,
    image: '/images/bag-backpack.jpg',
    badge: null,
    featured: false,
    description: 'بندهای پددار، جیب مخفی پشتی و چرم مقاوم برای استفاده روزانه.',
  },
  {
    slug: 'sport-backpack',
    name: 'کیف کوله ورزشی',
    brand: 'اکو',
    category: 'leather',
    price: 1950000,
    compare: 2400000,
    rating: 4.3,
    reviews: 27,
    image: '/images/bag-backpack-navy.jpg',
    badge: null,
    featured: false,
    description: 'بدنه سبک و ضدآب با جیب لپ‌تاپ؛ مناسب باشگاه و سفر کوتاه.',
  },
];

const posts = [
  {
    slug: 'how-to-choose-sneakers',
    title: 'راهنمای انتخاب کتانی مناسب برای استفاده روزانه',
    category: 'راهنمای خرید',
    date: '۱۶ مهر ۱۴۰۱',
    image: '/images/blog-1.jpg',
    excerpt:
      'قالب، نوع زیره و جنس رویه سه عاملی هستند که راحتی کتانی را در طول روز تعیین می‌کنند.',
    body: 'انتخاب کتانی درست فقط به ظاهر آن نیست. اگر روزی چند ساعت روی پا هستید، وزن کفش و نرمی کفی بیش از هر چیزی اهمیت دارد.\n\nقالب کفش باید در پنجه فضای کافی داشته باشد تا انگشتان آزاد باشند. زیره‌های فوم با چگالی متوسط برای پیاده‌روی شهری بهترین تعادل را بین نرمی و دوام ایجاد می‌کنند.\n\nبرای روزهای بارانی، رویه چرمی یا پوشش ضدآب را انتخاب کنید و همیشه یک جفت کفش جایگزین داشته باشید تا کفش بین استفاده‌ها خشک شود.',
  },
  {
    slug: 'leather-bag-care',
    title: 'چطور کیف چرم را برای سال‌ها نو نگه داریم؟',
    category: 'نگهداری',
    date: '۱۲ مهر ۱۴۰۱',
    image: '/images/blog-2.jpg',
    excerpt:
      'تمیز کردن منظم، دوری از رطوبت و استفاده از واکس مناسب عمر کیف چرم را چند برابر می‌کند.',
    body: 'چرم طبیعی یک ماده زنده است و در برابر خشکی، رطوبت و نور مستقیم واکنش نشان می‌دهد.\n\nهر دو ماه یک‌بار سطح کیف را با پارچه نرم و کمی مرطوب پاک کنید و بعد از خشک شدن کامل، واکس بی‌رنگ بزنید.\n\nکیف را همیشه در کاور پارچه‌ای نگه دارید و از آویزان کردن آن به بند در طولانی‌مدت پرهیز کنید تا فرم بدنه حفظ شود.',
  },
  {
    slug: 'running-shoes-guide',
    title: 'برای دویدن، کفش سبک بهتر است یا کفش با کوشن بیشتر؟',
    category: 'ورزش',
    date: '۸ مهر ۱۴۰۱',
    image: '/images/blog-3.jpg',
    excerpt:
      'انتخاب بین سبکی و جذب ضربه به مسافت، وزن و نوع گام شما بستگی دارد.',
    body: 'برای دوی سرعتی و مسافت کوتاه، کفش سبک با بازگشت انرژی بالا انتخاب بهتری است.\n\nاگر مسافت‌های طولانی می‌دوید یا وزن بیشتری دارید، کوشن ضخیم‌تر فشار وارد بر مفاصل را کم می‌کند.\n\nقاعده ساده: کفش را در پایان روز و با جوراب تمرین امتحان کنید، چون پا در آن ساعت کمی بزرگ‌تر است.',
  },
  {
    slug: 'bag-and-shoes-matching',
    title: 'ست کردن کیف و کفش؛ پنج قاعده‌ای که همیشه جواب می‌دهد',
    category: 'استایل',
    date: '۲ مهر ۱۴۰۱',
    image: '/images/blog-4.jpg',
    excerpt:
      'هماهنگی رنگ، جنس و حجم کیف و کفش می‌تواند استایل ساده را حرفه‌ای نشان دهد.',
    body: 'ست کردن دقیق کیف و کفش همیشه لازم نیست؛ هماهنگی در تن رنگ یا جنس کافی است.\n\nاگر کیف چرم براق دارید، کفش مات انتخاب کنید تا استایل سنگین نشود. برای استایل روزمره، کیف و کفش هم‌رنگ با یک اکسسوری متفاوت بهترین نتیجه را می‌دهد.\n\nاندازه کیف را با فرم بدن و موقعیت روزتان تنظیم کنید؛ کیف بزرگ برای روزهای کاری و کیف کوچک برای مهمانی.',
  },
  {
    slug: 'kids-shoes-size',
    title: 'راهنمای اندازه‌گیری پای کودک برای خرید کفش',
    category: 'کودکان',
    date: '۲۸ شهریور ۱۴۰۱',
    image: '/images/blog-5.jpg',
    excerpt:
      'نیم تا یک سانتی‌متر فضای اضافه در پنجه، بهترین حالت برای رشد پای کودک است.',
    body: 'پای کودک سریع رشد می‌کند، اما کفش بزرگ‌تر از اندازه هم می‌تواند به فرم گام آسیب بزند.\n\nکودک را در پایان روز روی کاغذ بایستید و فاصله نوک بلندترین انگشت تا پاشنه را اندازه بگیرید، سپس یک سانتی‌متر اضافه کنید.\n\nکفشی انتخاب کنید که بند یا چسب قابل تنظیم داشته باشد تا با تغییر فرم پا، تنظیم شود.',
  },
  {
    slug: 'online-shopping-tips',
    title: 'خرید آنلاین کفش بدون پشیمانی؛ چه نکاتی را ببینیم؟',
    category: 'راهنمای خرید',
    date: '۲۲ شهریور ۱۴۰۱',
    image: '/images/blog-6.jpg',
    excerpt:
      'جدول اندازه، جنس رویه و شرایط مرجوعی سه چیزی است که پیش از ثبت سفارش باید بخوانید.',
    body: 'در خرید آنلاین، عکس محصول تنها بخشی از تصمیم است. جدول اندازه فروشنده را با اندازه کفش فعلی خود مقایسه کنید.\n\nبه جنس رویه و آستر توجه کنید؛ کفش چرمی معمولاً یک سایز جمع‌تر از کتانی پارچه‌ای است.\n\nشرایط مرجوعی و گارانتی را پیش از پرداخت بخوانید تا در صورت ناسازگاری، بدون دردسر تعویض کنید.',
  },
];

const tables = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  image TEXT,
  sort INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INT NOT NULL,
  compare_price INT,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.5,
  reviews_count INT NOT NULL DEFAULT 0,
  image TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  badge TEXT,
  stock INT NOT NULL DEFAULT 25,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  body TEXT NOT NULL,
  image TEXT NOT NULL,
  date_label TEXT NOT NULL,
  category TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  postal_code TEXT,
  note TEXT,
  total INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT,
  name TEXT NOT NULL,
  price INT NOT NULL,
  qty INT NOT NULL,
  image TEXT
);

CREATE TABLE IF NOT EXISTS subscribers (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_slug);
`;

async function waitForDatabase(pool) {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      if (attempt === 60) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

async function main() {
  const pool = new Pool({ connectionString });
  await waitForDatabase(pool);

  await pool.query(tables);

  for (const category of categories) {
    await pool.query(
      `INSERT INTO categories (slug, name, image, sort) VALUES ($1, $2, $3, $4)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, image = EXCLUDED.image, sort = EXCLUDED.sort`,
      [category.slug, category.name, category.image, category.sort],
    );
  }

  for (const product of products) {
    await pool.query(
      `INSERT INTO products (slug, name, brand, description, price, compare_price, rating, reviews_count, image, category_slug, badge, is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (slug) DO NOTHING`,
      [
        product.slug,
        product.name,
        product.brand,
        product.description,
        product.price,
        product.compare,
        product.rating,
        product.reviews,
        product.image,
        product.category,
        product.badge,
        Boolean(product.featured),
      ],
    );
  }

  for (const post of posts) {
    await pool.query(
      `INSERT INTO posts (slug, title, excerpt, body, image, date_label, category)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO NOTHING`,
      [post.slug, post.title, post.excerpt, post.body, post.image, post.date, post.category],
    );
  }

  const accounts = [
    { name: 'مدیر فروشگاه', email: 'admin@halachin.ir', password: 'admin1234', role: 'admin' },
    { name: 'کاربر نمونه', email: 'demo@halachin.ir', password: 'demo1234', role: 'customer' },
  ];

  for (const account of accounts) {
    const passwordHash = await bcrypt.hash(account.password, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4)
       ON CONFLICT (email) DO NOTHING`,
      [account.name, account.email, passwordHash, account.role],
    );
  }

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  console.log(`[db] ready with ${rows[0].count} products`);
  await pool.end();
}

main().catch((error) => {
  console.error('[db] setup failed', error);
  process.exit(1);
});
