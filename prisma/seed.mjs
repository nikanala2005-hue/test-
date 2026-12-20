import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const IMG = {
  notebooks: "/images/products/notebooks.jpg",
  planner: "/images/products/planner.jpg",
  pens: "/images/products/pens.jpg",
  fountain: "/images/products/fountain-pen.jpg",
  pencils: "/images/products/pencils.jpg",
  mechanical: "/images/products/mechanical-pencil.jpg",
  markers: "/images/products/markers.jpg",
  highlighters: "/images/products/highlighters.jpg",
  watercolor: "/images/products/watercolor.jpg",
  brushes: "/images/products/brushes.jpg",
  sketchbook: "/images/products/sketchbook.jpg",
  crayons: "/images/products/crayons.jpg",
  backpack: "/images/products/backpack.jpg",
  pencilCase: "/images/products/pencil-case.jpg",
  geometry: "/images/products/geometry.jpg",
  calculator: "/images/products/calculator.jpg",
  flashcards: "/images/products/flashcards.jpg",
  sticky: "/images/products/sticky-notes.jpg",
  organizer: "/images/products/desk-organizer.jpg",
  tape: "/images/products/tape.jpg",
  gift: "/images/products/gift-set.jpg",
};

function normalizeFa(input) {
  return (input || "")
    .toString()
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(/ة/g, "ه")
    .replace(/[\u064B-\u0652\u200c\u200f\u200e]/g, " ")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const categories = [
  {
    slug: "notebook",
    name: "دفتر و دفترچه یادداشت",
    description: "دفترهای سیمی، جلد سخت و یادداشت‌های روزانه با کاغذ باکیفیت",
    image: IMG.notebooks,
    color: "#FCE5F0",
    icon: "notebook",
    sortOrder: 1,
  },
  {
    slug: "writing",
    name: "نوشت‌افزار و خودکار",
    description: "خودکار، روان‌نویس، مداد و ست‌های نوشتن برای هر سلیقه",
    image: IMG.pens,
    color: "#FFF4CC",
    icon: "pen",
    sortOrder: 2,
  },
  {
    slug: "art",
    name: "هنر و خلاقیت",
    description: "آبرنگ، قلم‌مو، مدادرنگی و لوازم طراحی حرفه‌ای",
    image: IMG.watercolor,
    color: "#C9F0EF",
    icon: "palette",
    sortOrder: 3,
  },
  {
    slug: "school",
    name: "لوازم مدرسه",
    description: "کوله‌پشتی، جامدادی و ست‌های کامل بازگشت به مدرسه",
    image: IMG.backpack,
    color: "#C9E9F8",
    icon: "backpack",
    sortOrder: 4,
  },
  {
    slug: "planner",
    name: "پلنر و برنامه‌ریزی",
    description: "پلنر سالانه، دفتر برنامه‌ریزی و تقویم رومیزی",
    image: IMG.planner,
    color: "#FFF9EF",
    icon: "calendar",
    sortOrder: 5,
  },
  {
    slug: "engineering",
    name: "لوازم مهندسی",
    description: "ست هندسه، خط‌کش و ابزارهای رسم فنی",
    image: IMG.geometry,
    color: "#F3EBFB",
    icon: "ruler",
    sortOrder: 6,
  },
  {
    slug: "educational",
    name: "سیستم‌های آموزشی",
    description: "فلش‌کارت، کارت آموزشی و ابزار یادگیری خلاق",
    image: IMG.flashcards,
    color: "#E9F7E3",
    icon: "graduation",
    sortOrder: 7,
  },
  {
    slug: "gift",
    name: "لوازم کادویی و فانتزی",
    description: "پک‌های هدیه، دفتر خاطرات و لوازم تحریر فانتزی",
    image: IMG.gift,
    color: "#FFE9DC",
    icon: "gift",
    sortOrder: 8,
  },
];

const brands = [
  { slug: "papernest", name: "پاپیرنست", description: "برند اختصاصی PaperNest با طراحی‌های خلاقانه" },
  { slug: "kokuyo", name: "کوکویو (Kokuyo)", description: "دفتر و لوازم اداری ژاپنی" },
  { slug: "pentel", name: "پنتل (Pentel)", description: "نوشت‌افزار حرفه‌ای ژاپنی" },
  { slug: "staedtler", name: "اشتادلر (Staedtler)", description: "ابزار رسم و طراحی آلمانی" },
  { slug: "faber-castell", name: "فابر کاستل (Faber-Castell)", description: "لوازم هنری و مدادرنگی حرفه‌ای" },
  { slug: "zebra", name: "زبرا (Zebra)", description: "خودکار و ماژیک با کیفیت" },
  { slug: "pilot", name: "پایلوت (Pilot)", description: "روان‌نویس و خودکار ژاپنی" },
  { slug: "maped", name: "ماپد (Maped)", description: "لوازم مدرسه و مهندسی" },
];

// image, name, subtitle, price, compareAt, sku, category, brand, rating, reviews, badge, stock, colors, extra
const productSeed = [
  // ---------- دفتر و دفترچه ----------
  ["notebooks", "دفتر یادداشت سیمی پاپیرنست مدل نست", "دفتر سیمی ۱۰۰ برگ با کاغذ کرم و جلد پاستلی", 245000, 310000, "PN-NB-001", "notebook", "papernest", 4.8, 126, "پرفروش", 48, ["صورتی", "آبی", "زرد"], { featured: true, best: true, materials: "کاغذ ۸۰ گرمی، جلد گلاسه سخت", dimensions: "A5 — ۱۴.۸ × ۲۱ سانتی‌متر" }],
  ["notebooks", "دفتر یادداشت جلد سخت A5 طرح پاستل", "جلد سخت مقاوم با بند کشی و صفحه نشان", 320000, null, "PN-NB-002", "notebook", "papernest", 4.7, 84, null, 32, ["کرم", "سبز", "بنفش"], { featured: true, materials: "جلد سخت، کاغذ ۱۰۰ گرمی", dimensions: "A5 — ۱۴.۸ × ۲۱ سانتی‌متر" }],
  ["notebooks", "مجموعه ۳ عددی دفتر یادداشت رنگارنگ", "سه دفتر ۶۴ برگی با طرح‌های متنوع", 385000, 460000, "PN-NB-003", "notebook", "papernest", 4.9, 201, "تخفیف ویژه", 60, ["چند رنگ"], { best: true, materials: "کاغذ ۷۰ گرمی", dimensions: "A5" }],
  ["notebooks", "دفتر یادداشت نقطه‌ای کوکویو", "کاغذ ژاپنی مخصوص بولت‌ژورنال", 410000, null, "PN-NB-004", "notebook", "kokuyo", 4.6, 58, null, 18, ["آبی", "خاکستری"], { materials: "کاغذ ۸۰ گرمی ژاپن", dimensions: "B5" }],
  ["notebooks", "دفتر تمرین ۱۰۰ برگ گلاسه", "مناسب مدرسه و دانشگاه با خط‌کشی تمیز", 98000, 120000, "PN-NB-005", "notebook", "papernest", 4.4, 312, null, 120, ["سفید"], { materials: "کاغذ ۷۵ گرمی", dimensions: "A4" }],
  ["notebooks", "دفتر خاطرات جلد پارچه‌ای", "دفتر خاطرات ۲۰۰ برگ با جلد پارچه‌ای دوخته‌شده", 465000, null, "PN-NB-006", "notebook", "papernest", 4.8, 41, "جدید", 22, ["زرشکی", "سرمه‌ای"], { materials: "جلد پارچه‌ای، کاغذ کرم", dimensions: "A5" }],

  // ---------- نوشت‌افزار ----------
  ["pens", "ست خودکار ژله‌ای ۱۲ رنگ", "نوک ۰.۵ میلی‌متر با جوهر روان و خشک‌شدن سریع", 265000, 320000, "PN-WR-001", "writing", "zebra", 4.7, 188, "پرفروش", 75, ["چند رنگ"], { featured: true, best: true, materials: "بدنه پلاستیکی، جوهر ژل" }],
  ["fountain", "خودکار روان‌نویس پنتل مدل ترادیو", "روان‌نویس کلاسیک با جریان جوهر یکنواخت", 890000, null, "PN-WR-002", "writing", "pentel", 4.9, 62, "ویژه", 15, ["مشکی", "آبی", "قرمز"], { featured: true, materials: "بدنه فلزی", dimensions: "طول ۱۴ سانتی‌متر" }],
  ["fountain", "ست روان‌نویس با ۶ کارتریج جوهر", "مناسب هدیه با جعبه و کارتریج اضافه", 1150000, 1350000, "PN-WR-003", "writing", "pilot", 4.8, 37, "تخفیف ویژه", 12, ["مشکی", "نقره‌ای"], { materials: "بدنه فلزی، جعبه هدیه" }],
  ["pens", "خودکار نازک نوک ۰.۵ میلی‌متر", "خودکار سبک و روان برای نوشتن طولانی", 65000, null, "PN-WR-004", "writing", "zebra", 4.5, 421, null, 200, ["آبی", "مشکی", "قرمز"], { materials: "پلاستیک ABS" }],
  ["mechanical", "مداد نوکی ۰.۵ با ۱۲ مغزی", "بدنه فلزی ضد لغزش با پاک‌کن قابل تعویض", 185000, 220000, "PN-WR-005", "writing", "pentel", 4.6, 96, null, 54, ["مشکی", "آبی", "صورتی"], { materials: "بدنه فلزی" }],
  ["pens", "ست خودکار رنگی ۶ عددی پاستل", "رنگ‌های ملایم پاستلی مناسب نوت‌برداری", 195000, null, "PN-WR-006", "writing", "papernest", 4.6, 74, "جدید", 44, ["پاستل"], { materials: "پلاستیک، جوهر ژل" }],

  // ---------- هنر و خلاقیت ----------
  ["watercolor", "ست آبرنگ ۲۴ رنگ با قلم‌مو", "کیک آبرنگ مرطوب با رنگ‌دانه بالا", 780000, 890000, "PN-AR-001", "art", "faber-castell", 4.9, 143, "پرفروش", 26, ["چند رنگ"], { featured: true, best: true, materials: "پیگمنت هنری، جعبه فلزی" }],
  ["brushes", "ست قلم‌مو طراحی ۱۲ عددی", "موی مصنوعی با تیغه‌های متنوع", 340000, null, "PN-AR-002", "art", "staedtler", 4.7, 88, null, 35, ["قهوه‌ای"], { materials: "موی مصنوعی، دسته چوبی" }],
  ["sketchbook", "آلبوم طراحی A4 ۱۲۰ گرم", "کاغذ ضخیم مناسب آبرنگ و اسکچ", 265000, 300000, "PN-AR-003", "art", "papernest", 4.8, 112, null, 40, ["سفید"], { featured: true, materials: "کاغذ ۱۲۰ گرمی", dimensions: "A4" }],
  ["pencils", "ست مداد رنگی ۳۶ رنگ حرفه‌ای", "مغزی نرم و رنگ‌پذیری بالا", 620000, 720000, "PN-AR-004", "art", "faber-castell", 4.9, 236, "پرفروش", 30, ["چند رنگ"], { best: true, materials: "چوب سدر، پیگمنت" }],
  ["crayons", "پاستل روغنی ۲۴ رنگ", "بافت نرم برای تکنیک‌های ترکیبی", 285000, null, "PN-AR-005", "art", "faber-castell", 4.6, 69, null, 38, ["چند رنگ"], { materials: "پاستل روغنی" }],
  ["markers", "ست ماژیک الکلی ۴۸ رنگ", "دو سر، مخصوص طراحی و مانگا", 1290000, 1590000, "PN-AR-006", "art", "zebra", 4.8, 91, "تخفیف ویژه", 14, ["چند رنگ"], { materials: "جوهر الکلی، بدنه پلاستیکی" }],

  // ---------- لوازم مدرسه ----------
  ["backpack", "کوله‌پشتی مدرسه ارگونومیک", "پشتی طبی، جادار و ضدآب برای مدرسه", 1890000, 2250000, "PN-SC-001", "school", "maped", 4.8, 174, "پرفروش", 20, ["آبی", "صورتی", "سبز"], { featured: true, best: true, materials: "پارچه پلی‌استر ضدآب", dimensions: "۴۵ × ۳۰ × ۱۵ سانتی‌متر" }],
  ["pencilCase", "جامدادی دو طبقه فانتزی", "جامدادی پارچه‌ای با دو زیپ و فضای زیاد", 420000, 480000, "PN-SC-002", "school", "papernest", 4.7, 132, null, 46, ["صورتی", "آبی", "زرد"], { featured: true, materials: "پارچه کانواس" }],
  ["geometry", "ست هندسه مهندسی ۹ پارچه", "پرگار، گونیا، نقاله و خط‌کش در جعبه", 195000, null, "PN-SC-003", "school", "maped", 4.5, 88, null, 52, ["نقره‌ای"], { materials: "فلز و پلاستیک ABS" }],
  ["pencils", "جعبه مداد رنگی ۲۴ رنگ مدرسه", "مداد رنگی مقاوم با نوک نشکن", 310000, 360000, "PN-SC-004", "school", "staedtler", 4.6, 205, null, 64, ["چند رنگ"], { materials: "چوب، مغزی رنگی" }],
  ["pencilCase", "جامدادی پارچه‌ای طرح کهکشان", "سبک و مقاوم با طرح فضایی", 285000, null, "PN-SC-005", "school", "papernest", 4.4, 57, "جدید", 33, ["سرمه‌ای", "بنفش"], { materials: "پارچه کانواس" }],
  ["backpack", "کوله‌پشتی دبستانی سبک", "مناسب پایه اول تا ششم با وزن کم", 1250000, null, "PN-SC-006", "school", "maped", 4.5, 61, null, 17, ["قرمز", "آبی"], { materials: "پلی‌استر" }],

  // ---------- پلنر ----------
  ["planner", "پلنر سالانه ۱۴۰۵", "برنامه‌ریزی ماهانه و هفتگی با استیکر", 540000, 620000, "PN-PL-001", "planner", "papernest", 4.9, 158, "پرفروش", 28, ["کرم", "سبز", "بنفش"], { featured: true, best: true, materials: "کاغذ ۱۰۰ گرمی، جلد سخت" }],
  ["planner", "دفتر برنامه‌ریزی هفتگی", "۸۰ هفته برنامه‌ریزی با فضای یادداشت", 390000, null, "PN-PL-002", "planner", "kokuyo", 4.7, 93, null, 34, ["آبی", "صورتی"], { materials: "کاغذ ژاپنی" }],
  ["planner", "پلنر روزانه با جلد چرمی", "دفتر روزانه با بند و جیب کارت", 620000, 700000, "PN-PL-003", "planner", "papernest", 4.8, 66, null, 19, ["قهوه‌ای", "مشکی"], { materials: "جلد چرم مصنوعی" }],
  ["planner", "تقویم رومیزی ۱۴۰۵", "تقویم ایستاده با طراحی مینیمال", 165000, null, "PN-PL-004", "planner", "papernest", 4.5, 42, "جدید", 45, ["سفید", "کرم"], { materials: "کاغذ گلاسه، پایه مقوایی" }],
  ["tape", "استیکر برنامه‌ریزی و بولت‌ژورنال", "مجموعه ۱۲ شیت استیکر طرح‌دار", 145000, null, "PN-PL-005", "planner", "papernest", 4.6, 77, null, 58, ["چند رنگ"], { materials: "کاغذ چسبان" }],
  ["planner", "دفتر بولت‌ژورنال نقطه‌ای", "۱۶۰ صفحه نقطه‌ای با کاغذ بدون شفافیت", 430000, null, "PN-PL-006", "planner", "kokuyo", 4.8, 54, null, 23, ["خاکستری", "زرد"], { materials: "کاغذ ۱۰۰ گرمی" }],

  // ---------- لوازم مهندسی ----------
  ["geometry", "ست رسم فنی مهندسی", "پرگار فلزی و خط‌کش‌های دقیق", 340000, 390000, "PN-EN-001", "engineering", "staedtler", 4.7, 71, null, 27, ["نقره‌ای"], { materials: "فلز" }],
  ["geometry", "خط‌کش T مهندسی ۶۰ سانتی", "خط‌کش T شفاف برای نقشه‌کشی", 185000, null, "PN-EN-002", "engineering", "maped", 4.4, 39, null, 31, ["شفاف"], { materials: "پلاستیک آکریلیک" }],
  ["geometry", "نقاله و گونیا حرفه‌ای", "ست دو پارچه با درجه‌بندی دقیق", 240000, null, "PN-EN-003", "engineering", "staedtler", 4.6, 45, null, 36, ["شفاف"], { materials: "پلاستیک شفاف" }],
  ["calculator", "ماشین‌حساب مهندسی ۲۴۰ کاره", "مناسب دبیرستان و دانشگاه", 1450000, 1690000, "PN-EN-004", "engineering", "maped", 4.8, 58, "تخفیف ویژه", 13, ["سرمه‌ای"], { materials: "پلاستیک مقاوم" }],
  ["geometry", "پرگار فلزی دقیق با قفل", "پرگار حرفه‌ای با دهانه قابل تنظیم", 295000, null, "PN-EN-005", "engineering", "staedtler", 4.7, 33, null, 24, ["نقره‌ای"], { materials: "فلز آبکاری‌شده" }],
  ["organizer", "تخته رسم A3 با گیره", "تخته رسم سبک با سطح صاف", 680000, null, "PN-EN-006", "engineering", "maped", 4.5, 22, "جدید", 11, ["چوبی"], { materials: "MDF و آلومینیوم" }],

  // ---------- سیستم‌های آموزشی ----------
  ["flashcards", "فلش‌کارت آموزشی الفبای فارسی", "۶۴ کارت تصویری برای یادگیری حروف", 185000, 220000, "PN-ED-001", "educational", "papernest", 4.8, 118, "پرفروش", 48, ["چند رنگ"], { featured: true, best: true, materials: "مقوای گلاسه ۳۰۰ گرم" }],
  ["flashcards", "پک کارت آموزشی اعداد و شمارش", "کارت‌های اعداد با تصویر و تمرین", 165000, null, "PN-ED-002", "educational", "papernest", 4.7, 86, null, 52, ["چند رنگ"], { materials: "مقوای گلاسه" }],
  ["flashcards", "بازی آموزشی ساخت کلمات", "بازی گروهی برای تقویت املا", 245000, null, "PN-ED-003", "educational", "papernest", 4.6, 64, null, 39, ["چند رنگ"], { materials: "مقوا و چوب" }],
  ["notebooks", "مجموعه کتاب کار پیش‌دبستانی", "۴ جلد تمرین آمادگی برای مدرسه", 390000, 450000, "PN-ED-004", "educational", "papernest", 4.7, 72, null, 30, ["چند رنگ"], { materials: "کاغذ تحریر" }],
  ["sticky", "لوحه وایت‌برد کوچک قابل نوشتن", "تخته کوچک با ماژیک وایت‌برد", 215000, null, "PN-ED-005", "educational", "papernest", 4.4, 31, null, 26, ["سفید"], { materials: "سطح مغناطیسی" }],
  ["sticky", "یادداشت چسبان آموزشی ۵ رنگ", "۵ بلوک ۱۰۰ برگی برای مرور درس", 145000, 175000, "PN-ED-006", "educational", "papernest", 4.5, 149, null, 80, ["چند رنگ"], { materials: "کاغذ چسبان" }],

  // ---------- کادویی و فانتزی ----------
  ["gift", "پک هدیه لوازم تحریر", "ست کامل در جعبه هدیه با کارت تبریک", 890000, 990000, "PN-GF-001", "gift", "papernest", 4.9, 97, "پرفروش", 24, ["چند رنگ"], { featured: true, best: true, materials: "کاغذ و مقوا، جعبه هدیه" }],
  ["tape", "ست نوار چسب واشی ۱۰ عددی", "طرح‌های گل و هندسی برای ژورنال", 175000, null, "PN-GF-002", "gift", "papernest", 4.6, 63, null, 57, ["چند رنگ"], { materials: "کاغذ واشی" }],
  ["gift", "جعبه هدیه نوشت‌افزار فانتزی", "ست مینیاتوری با طرح‌های کارتونی", 465000, null, "PN-GF-003", "gift", "papernest", 4.5, 48, "جدید", 29, ["صورتی", "آبی"], { materials: "کاغذ و پلاستیک" }],
  ["notebooks", "دفتر خاطرات قفل‌دار", "دفتر خاطرات با قفل و کلید کوچک", 395000, 450000, "PN-GF-004", "gift", "papernest", 4.7, 81, null, 26, ["صورتی", "بنفش"], { materials: "جلد سخت، قفل فلزی" }],
  ["sticky", "استیکر و برچسب فانتزی", "بیش از ۲۰۰ استیکر برای تزیین", 95000, null, "PN-GF-005", "gift", "papernest", 4.4, 133, null, 90, ["چند رنگ"], { materials: "کاغذ برچسب" }],
  ["organizer", "سازمان‌دهنده رومیزی چوبی", "پایه مداد و جامدادی رومیزی", 520000, 580000, "PN-GF-006", "gift", "papernest", 4.6, 55, null, 18, ["چوبی"], { featured: true, materials: "چوب راش" }],
];

const categoryImagePool = {
  notebook: [IMG.notebooks, IMG.planner, IMG.tape],
  writing: [IMG.pens, IMG.fountain, IMG.mechanical],
  art: [IMG.watercolor, IMG.brushes, IMG.pencils],
  school: [IMG.backpack, IMG.pencilCase, IMG.geometry],
  planner: [IMG.planner, IMG.notebooks, IMG.tape],
  engineering: [IMG.geometry, IMG.calculator, IMG.organizer],
  educational: [IMG.flashcards, IMG.sticky, IMG.notebooks],
  gift: [IMG.gift, IMG.tape, IMG.organizer],
};

async function main() {
  console.log("Seeding PaperNest…");

  const categoryIds = {};
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, image: c.image, color: c.color, sortOrder: c.sortOrder },
      create: c,
    });
    categoryIds[c.slug] = row.id;
  }

  const brandIds = {};
  for (const b of brands) {
    const row = await prisma.brand.upsert({ where: { slug: b.slug }, update: { name: b.name }, create: b });
    brandIds[b.slug] = row.id;
  }

  const categoryName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const brandName = Object.fromEntries(brands.map((b) => [b.slug, b.name]));
  const productIds = {};

  for (const p of productSeed) {
    const [img, name, subtitle, price, compareAtPrice, sku, category, brand, rating, reviewCount, badge, stock, colors, extra] = p;
    const gallery = [IMG[img], ...categoryImagePool[category].filter((u) => u !== IMG[img])];
    const searchText = normalizeFa(
      [name, subtitle, categoryName[category], brandName[brand], (colors || []).join(" "), extra.materials || ""].join(" "),
    );
    const data = {
      name,
      subtitle,
      description: `${subtitle} — ${name} از ${brandName[brand]} با کیفیت ساخت بالا و طراحی خلاقانه، انتخابی مناسب برای دانش‌آموزان، دانشجویان، هنرمندان و کارمندان است. تمام محصولات PaperNest پیش از ارسال بررسی و بسته‌بندی می‌شوند.`,
      price,
      compareAtPrice,
      sku,
      stock,
      rating,
      reviewCount,
      badge,
      colors,
      sizes: [],
      materials: extra.materials || null,
      dimensions: extra.dimensions || null,
      shippingNote: "ارسال از انبار تهران در ۲۴ ساعت کاری",
      returnPolicy: "۷ روز ضمانت بازگشت کالا در صورت عدم استفاده",
      specs: {
        "برند": brandName[brand],
        "دسته‌بندی": categoryName[category],
        "کد کالا": sku,
        "کشور سازنده": brand === "papernest" ? "ایران" : "بین‌المللی",
      },
      isFeatured: !!extra.featured,
      isBestSeller: !!extra.best,
      searchText,
      brandId: brandIds[brand],
      categoryId: categoryIds[category],
    };

    const product = await prisma.product.upsert({
      where: { slug: sku.toLowerCase() },
      update: {},
      create: { slug: sku.toLowerCase(), ...data },
    });
    productIds[sku] = product.id;

    const existingImages = await prisma.productImage.count({ where: { productId: product.id } });
    if (!existingImages) {
      await prisma.productImage.createMany({
        data: gallery.map((url, i) => ({ productId: product.id, url, alt: `${name} — تصویر ${i + 1}`, sortOrder: i })),
      });
    }

    const existingVariants = await prisma.productVariant.count({ where: { productId: product.id } });
    if (!existingVariants) {
      const rows = [];
      if (colors && colors.length) {
        colors.forEach((c, i) => rows.push({ productId: product.id, group: "رنگ", value: c, priceDelta: 0, stock: i % 3 === 0 ? stock : Math.max(2, Math.floor(stock / 3)) }));
      }
      rows.push({ productId: product.id, group: "بسته", value: "تکی", priceDelta: 0, stock });
      rows.push({ productId: product.id, group: "بسته", value: "۲ عددی", priceDelta: Math.round(price * 0.05), stock: Math.max(2, Math.floor(stock / 2)) });
      await prisma.productVariant.createMany({ data: rows });
    }
  }

  // ---------- Hero slides ----------
  const slides = [
    {
      title: "لوازم تحریر کوچک، ایده‌های بزرگ!",
      subtitle: "هر آنچه برای ساختن ایده‌های خلاقانه نیاز دارید، در اینجا پیدا کنید.",
      badge: "کالکشن بازگشت به مدرسه",
      ctaLabel: "مشاهده محصولات",
      ctaHref: "/products",
      image: "/images/hero/slide-school.jpg",
      theme: "blue",
      sortOrder: 1,
    },
    {
      title: "رنگ‌ها را روی کاغذ بیاورید",
      subtitle: "آبرنگ، مدادرنگی و قلم‌موهای حرفه‌ای برای خلق آثار ماندگار.",
      badge: "کالکشن هنر و خلاقیت",
      ctaLabel: "خرید لوازم هنری",
      ctaHref: "/products?category=art",
      image: "/images/hero/slide-art.jpg",
      theme: "pink",
      sortOrder: 2,
    },
    {
      title: "برنامه‌ریزی زیبا، روزهای منظم",
      subtitle: "پلنر و دفترهای یادداشت با طراحی مینیمال برای هر روز شما.",
      badge: "کالکشن پلنر و دفتر",
      ctaLabel: "دیدن پلنرها",
      ctaHref: "/products?category=planner",
      image: "/images/hero/slide-planner.jpg",
      theme: "cream",
      sortOrder: 3,
    },
  ];
  const slideCount = await prisma.heroSlide.count();
  if (!slideCount) await prisma.heroSlide.createMany({ data: slides });

  // ---------- Promotional banners ----------
  const bannerCount = await prisma.promotionalBanner.count();
  if (!bannerCount) {
    await prisma.promotionalBanner.createMany({
      data: [
        {
          title: "یادگیری را خوشحال‌تر کنید",
          description: "با لوازم تحریر باکیفیت برای موفقیت بیشتر آماده شوید.",
          ctaLabel: "همین حالا خرید کنید",
          ctaHref: "/products?category=school",
          image: "/images/promo/promo-school.jpg",
          theme: "pink",
          sortOrder: 1,
        },
        {
          title: "بدون محدودیت خلاقیت کنید",
          description: "با لوازم هنری و خلاقیت برای خلق آثار شگفت‌انگیز.",
          ctaLabel: "مشاهده محصولات",
          ctaHref: "/products?category=art",
          image: "/images/promo/promo-art.jpg",
          theme: "turquoise",
          sortOrder: 2,
        },
      ],
    });
  }

  // ---------- Campaign (real scheduled dates) ----------
  const campaignCount = await prisma.campaign.count();
  if (!campaignCount) {
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + 6);
    await prisma.campaign.create({
      data: {
        title: "پیشنهادهای شگفت‌انگیز بازگشت به مدرسه",
        description: "تا پایان کمپین، روی ست‌های منتخب تا ۲۵٪ تخفیف بگیرید.",
        image: "/images/promo/promo-school.jpg",
        ctaLabel: "مشاهده تخفیف‌ها",
        ctaHref: "/products?discount=1",
        endsAt,
      },
    });
  }

  // ---------- Coupons ----------
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", type: "PERCENT", value: 10, minSubtotal: 300000, maxUses: 500 },
  });
  await prisma.coupon.upsert({
    where: { code: "SCHOOL50" },
    update: {},
    create: { code: "SCHOOL50", type: "FIXED", value: 50000, minSubtotal: 500000, maxUses: 200 },
  });

  // ---------- Users ----------
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@papernest.ir";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "PaperNest@1404";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "مدیر PaperNest",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
      phone: "02191001234",
    },
  });
  const customer = await prisma.user.upsert({
    where: { email: "sara@example.com" },
    update: {},
    create: {
      email: "sara@example.com",
      name: "سارا محمدی",
      passwordHash: await bcrypt.hash("Demo@1404", 10),
      phone: "09121234567",
    },
  });

  // ---------- Sample reviews (clearly marked as sample content) ----------
  const reviewCount = await prisma.review.count();
  if (!reviewCount) {
    const reviewTargets = ["PN-NB-001", "PN-WR-001", "PN-AR-001", "PN-SC-001", "PN-PL-001", "PN-GF-001", "PN-ED-001", "PN-AR-004"];
    const authors = [
      ["علی رضایی", 5, "تنوع محصولات و قیمت‌ها عالیه. کیفیت کاغذ دفترها واقعاً خوبه و بسته‌بندی سالم رسید."],
      ["سارا محمدی", 5, "کیفیت محصولات عالی و ارسال سریع بود. برای هدیه گرفتم و خیلی پسندیدند."],
      ["نگار احمدی", 4, "رنگ‌ها دقیقاً مثل عکس بود. فقط کمی زودتر از موعد می‌خواستم که شد."],
      ["امیر کریمی", 5, "پشتیبانی خیلی خوب جواب داد و راهنمایی کرد کدوم ست مناسب مدرسه پسرمه."],
      ["مریم حسینی", 5, "دفترها خیلی خوش‌دست و باکیفیتن. حتماً بازم خرید می‌کنم."],
      ["رضا شریفی", 4, "ارزش خریدش بالا بود، مخصوصاً با تخفیف. بسته‌بندی هم مرتب."],
      ["فاطمه نوری", 5, "برای کلاس طراحی گرفتم، کیفیت رنگ‌ها فوق‌العاده‌ست."],
      ["حسین مرادی", 5, "سفارشم دو روزه رسید و همه چیز دقیقاً مطابق توضیحات بود."],
    ];
    const data = [];
    reviewTargets.forEach((sku, i) => {
      for (let k = 0; k < 2; k++) {
        const a = authors[(i * 2 + k) % authors.length];
        data.push({
          productId: productIds[sku],
          authorName: a[0],
          rating: a[1],
          body: a[2],
          isSample: true,
          isApproved: true,
          createdAt: new Date(Date.now() - (i * 3 + k) * 86400000),
        });
      }
    });
    await prisma.review.createMany({ data });
  }

  // ---------- Blog ----------
  const blogCategory = await prisma.blogCategory.upsert({
    where: { slug: "ideas" },
    update: {},
    create: { slug: "ideas", name: "ایده و الهام" },
  });
  const posts = [
    {
      slug: "rahnamaye-kharid-daftar",
      title: "راهنمای انتخاب دفتر مناسب برای هر کاربرد",
      excerpt: "سیمی یا جلد سخت؟ کاغذ کرم یا سفید؟ در این مقاله یاد می‌گیرید چطور دفتر مناسب خودتان را انتخاب کنید.",
      image: IMG.notebooks,
      readMinutes: 5,
      content:
        "انتخاب دفتر فقط یک انتخاب ظاهری نیست؛ نوع صحافی، جنس کاغذ و اندازه دفتر روی تجربه نوشتن شما اثر مستقیم دارد.\n\nدفترهای سیمی برای باز شدن کامل و نوشتن روی هر دو صفحه مناسب‌اند. دفترهای جلد سخت دوام بیشتری دارند و برای استفاده روزمره و سفر انتخاب بهتری هستند.\n\nاگر با خودکار ژله‌ای می‌نویسید، کاغذ ۸۰ گرمی به بالا انتخاب کنید تا جوهر به پشت صفحه نفوذ نکند. برای بولت‌ژورنال، کاغذ نقطه‌ای با گرماژ ۱۰۰ گرم بهترین گزینه است.",
    },
    {
      slug: "chegoneh-miz-kar-khalagh-sakhte",
      title: "چطور یک میز کار خلاقانه بچینیم؟",
      excerpt: "با چند تغییر ساده در چیدمان میز، فضایی الهام‌بخش برای نوشتن و طراحی بسازید.",
      image: IMG.organizer,
      readMinutes: 4,
      content:
        "یک میز مرتب و رنگارنگ، تمرکز را بیشتر می‌کند. اولین قدم جدا کردن ابزارهای پرکاربرد از بقیه است: خودکار و مداد در دسترس، بقیه در کشو.\n\nیک سازمان‌دهنده رومیزی کوچک و یک جامدادی باز، فضای کمی می‌گیرند اما همه چیز را در دید شما قرار می‌دهند.\n\nنور طبیعی را به سمت راست یا چپ میز هدایت کنید و یک دفتر یادداشت برای ایده‌های ناگهانی همیشه روی میز بگذارید.",
    },
    {
      slug: "abzari-honari-baraye-shoroo",
      title: "برای شروع نقاشی، چه لوازمی لازم است؟",
      excerpt: "لیست کوتاه و کاربردی لوازم هنری برای کسانی که تازه می‌خواهند نقاشی را شروع کنند.",
      image: IMG.watercolor,
      readMinutes: 6,
      content:
        "برای شروع لازم نیست همه لوازم حرفه‌ای را یک‌جا بخرید. یک آلبوم طراحی با کاغذ ۱۲۰ گرمی، یک ست مداد رنگی ۲۴ رنگ و یک ست آبرنگ کوچک کافی است.\n\nقلم‌موی گرد سایز ۶ و قلم‌موی تخت سایز ۱۲ بیشتر کارهای روزمره را پوشش می‌دهند. یک مداد HB، پاک‌کن نرم و تراش هم پایه هر کار هنری است.\n\nمهم‌ترین نکته این است که شروع کنید؛ بقیه لوازم به مرور و با شناخت سبک خودتان اضافه می‌شوند.",
    },
  ];
  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: { ...post, categoryId: blogCategory.id, isPublished: true, publishedAt: new Date() },
    });
  }

  // ---------- Address for demo customer ----------
  const addressCount = await prisma.address.count({ where: { userId: customer.id } });
  if (!addressCount) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        fullName: "سارا محمدی",
        phone: "09121234567",
        province: "تهران",
        city: "تهران",
        postalCode: "1969764511",
        address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳",
        isDefault: true,
      },
    });
  }

  // ---------- Demo orders (payments stay pending: no gateway is configured) ----------
  const orderCount = await prisma.order.count();
  if (!orderCount) {
    const demoOrders = [
      ["سارا محمدی", "09121234567", "PROCESSING", "PN-NB-001", 2, "PN-WR-001", 1],
      ["علی رضایی", "09131112233", "SHIPPED", "PN-AR-001", 1, "PN-AR-004", 1],
      ["نگار احمدی", "09351112244", "DELIVERED", "PN-SC-001", 1, "PN-SC-002", 1],
      ["امیر کریمی", "09121239876", "PROCESSING", "PN-PL-001", 1, "PN-PL-005", 2],
      ["مریم حسینی", "09197778899", "PENDING", "PN-GF-001", 1, "PN-GF-002", 1],
      ["رضا شریفی", "09361234567", "CANCELED", "PN-ED-001", 2, "PN-ED-006", 1],
    ];
    for (let i = 0; i < demoOrders.length; i++) {
      const [name, phone, status, sku1, q1, sku2, q2] = demoOrders[i];
      const p1 = await prisma.product.findUnique({ where: { slug: sku1.toLowerCase() }, include: { images: { take: 1 } } });
      const p2 = await prisma.product.findUnique({ where: { slug: sku2.toLowerCase() }, include: { images: { take: 1 } } });
      if (!p1 || !p2) continue;
      const subtotal = p1.price * q1 + p2.price * q2;
      const shippingCost = subtotal > 1000000 ? 0 : 45000;
      const createdAt = new Date(Date.now() - (i + 1) * 86400000);
      await prisma.order.create({
        data: {
          orderNumber: `PN-${1404}${String(1000 + i)}`,
          userId: i === 0 ? customer.id : null,
          customerName: name,
          phone,
          province: "تهران",
          city: "تهران",
          postalCode: "1969764511",
          address: "خیابان ولیعصر، پلاک ۱۲",
          shippingMethod: "پست پیشتاز",
          shippingCost,
          subtotal,
          total: subtotal + shippingCost,
          status,
          paymentStatus: "PENDING",
          trackingCode: status === "SHIPPED" || status === "DELIVERED" ? `TRK${100200 + i}` : null,
          note: "سفارش نمونه برای نمایش داشبورد",
          createdAt,
          items: {
            create: [
              { productId: p1.id, name: p1.name, image: p1.images[0]?.url || "", unitPrice: p1.price, quantity: q1 },
              { productId: p2.id, name: p2.name, image: p2.images[0]?.url || "", unitPrice: p2.price, quantity: q2 },
            ],
          },
          payment: { create: { provider: "pending", status: "PENDING", amount: subtotal + shippingCost } },
        },
      });
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
