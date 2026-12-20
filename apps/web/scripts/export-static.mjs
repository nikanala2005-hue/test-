#!/usr/bin/env node
/**
 * Builds the upload-ready static demo package.
 *
 *   docker compose -f docker-compose.base44.yml exec -T web node scripts/export-static.mjs
 *
 * Output:
 *   apps/web/dist-static/site/                          ← upload these files to public_html
 *   apps/web/dist-static/autodrive-static-demo.zip      ← the same tree as one ZIP
 *
 * The bundle is produced by vite.static.config.js (single classic script, relative
 * asset paths). Catalogue content comes from static-data/demo-data.json, which is a
 * snapshot of the real database captured by scripts/snapshot-data.mjs.
 */
// The compose dev container runs with NODE_ENV=development so Vite/HMR behave;
// the demo package must be a production build (otherwise the JSX runtime and
// React itself are emitted in development mode). Set before Vite resolves config.
process.env.NODE_ENV = 'production';

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { fileForPath } from '../src/static/routes.js';
import { zipDirectory } from './lib-zip.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT_ROOT = path.join(ROOT, 'dist-static');
const SITE = path.join(OUT_ROOT, 'site');
const DATA_FILE = path.join(ROOT, 'static-data', 'demo-data.json');
const ZIP_FILE = path.join(OUT_ROOT, 'autodrive-static-demo.zip');

const BRAND = 'اتو درایو';
const DEFAULT_DESCRIPTION =
  'اتو درایو؛ فروشگاه اینترنتی قطعات یدکی و لوازم خودرو با ضمانت اصالت کالا، ارسال سریع به سراسر کشور و بازگشت کالا تا ۳۰ روز.';

const STATIC_PAGES = [
  { path: '/', title: `${BRAND} | فروشگاه آنلاین قطعات و لوازم یدکی خودرو`, description: DEFAULT_DESCRIPTION },
  { path: '/shop', title: `فروشگاه قطعات خودرو | ${BRAND}`, description: 'خرید آنلاین قطعات یدکی و لوازم خودرو با فیلتر بر اساس دسته‌بندی، برند، خودرو و قیمت.' },
  { path: '/brands', title: `برندها | ${BRAND}`, description: 'برندهای معتبر قطعات یدکی موجود در اتو درایو.' },
  { path: '/about', title: `درباره ما | ${BRAND}`, description: 'درباره اتو درایو، فروشگاه تخصصی قطعات یدکی و لوازم خودرو.' },
  { path: '/contact', title: `تماس با ما | ${BRAND}`, description: 'راه‌های ارتباط با پشتیبانی اتو درایو.' },
  { path: '/cart', title: `سبد خرید | ${BRAND}`, description: 'سبد خرید شما در اتو درایو.' },
  { path: '/checkout', title: `تسویه حساب | ${BRAND}`, description: 'تکمیل اطلاعات ارسال و پرداخت سفارش.' },
  { path: '/order-success', title: `سفارش ثبت شد | ${BRAND}`, description: 'سفارش شما با موفقیت ثبت شد.' },
  { path: '/login', title: `ورود به حساب | ${BRAND}`, description: 'ورود به حساب کاربری اتو درایو.' },
  { path: '/register', title: `ثبت‌نام | ${BRAND}`, description: 'ساخت حساب کاربری در اتو درایو.' },
  { path: '/forgot-password', title: `بازیابی رمز عبور | ${BRAND}`, description: 'بازیابی رمز عبور حساب اتو درایو.' },
  { path: '/reset-password', title: `تعیین رمز جدید | ${BRAND}`, description: 'تعیین رمز عبور جدید.' },
  { path: '/account', title: `حساب کاربری | ${BRAND}`, description: 'پنل کاربری اتو درایو.' },
  { path: '/account/orders', title: `سفارش‌های من | ${BRAND}`, description: 'تاریخچه سفارش‌های شما.' },
  { path: '/account/addresses', title: `آدرس‌های من | ${BRAND}`, description: 'مدیریت آدرس‌های ارسال.' },
  { path: '/account/wishlist', title: `علاقه‌مندی‌ها | ${BRAND}`, description: 'محصولات مورد علاقه شما.' },
  { path: '/account/reviews', title: `نظرات من | ${BRAND}`, description: 'نظرات ثبت‌شده شما.' },
  { path: '/account/recently-viewed', title: `بازدیدهای اخیر | ${BRAND}`, description: 'محصولاتی که اخیراً دیده‌اید.' },
  { path: '/admin', title: `داشبورد مدیریت | ${BRAND}`, description: 'داشبورد مدیریت اتو درایو.' },
  { path: '/admin/products', title: `مدیریت محصولات | ${BRAND}`, description: 'مدیریت محصولات فروشگاه.' },
  { path: '/admin/orders', title: `مدیریت سفارش‌ها | ${BRAND}`, description: 'مدیریت سفارش‌های فروشگاه.' },
  { path: '/admin/customers', title: `مشتریان | ${BRAND}`, description: 'فهرست مشتریان.' },
  { path: '/admin/categories', title: `دسته‌بندی‌ها | ${BRAND}`, description: 'مدیریت دسته‌بندی‌ها.' },
  { path: '/admin/brands', title: `برندها | ${BRAND}`, description: 'مدیریت برندها.' },
  { path: '/admin/banners', title: `بنرها | ${BRAND}`, description: 'مدیریت بنرهای فروشگاه.' },
  { path: '/admin/coupons', title: `کدهای تخفیف | ${BRAND}`, description: 'مدیریت کدهای تخفیف.' },
  { path: '/admin/reviews', title: `نظرات | ${BRAND}`, description: 'مدیریت نظرات مشتریان.' },
  { path: '/admin/newsletter', title: `خبرنامه | ${BRAND}`, description: 'اعضای خبرنامه.' },
  { path: '/admin/messages', title: `پیام‌ها | ${BRAND}`, description: 'پیام‌های تماس با ما.' },
  { path: '/admin/settings', title: `تنظیمات | ${BRAND}`, description: 'تنظیمات فروشگاه.' },
  { path: '/404', title: `صفحه پیدا نشد | ${BRAND}`, description: 'صفحه مورد نظر پیدا نشد.' },
];

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none">
<path d="M24 5.5 40.5 41h-8.6L24 21.4 16.1 41H7.5L24 5.5Z" fill="#D71920"/>
<path d="M18.6 31.2h10.8l3.4 7.6H15.2l3.4-7.6Z" fill="#D71920" opacity="0.55"/>
<path d="M33.5 8.5h11l-4.6 6h-9.6l3.2-6Z" fill="#D71920" opacity="0.4"/>
</svg>`;

const escapeHtml = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const htmlFor = ({ path: route, title, description }) => `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#080808" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description || DEFAULT_DESCRIPTION)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(BRAND)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description || DEFAULT_DESCRIPTION)}" />
    <meta property="og:image" content="assets/img/hero.jpg" />
    <link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg" />
    <link rel="preload" href="assets/fonts/Vazirmatn-400.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="assets/fonts/Vazirmatn-800.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="assets/css/app.css" />
  </head>
  <body>
    <div id="root"></div>
    <noscript>
      <div style="padding:40px 20px;text-align:center;font-family:system-ui,sans-serif">
        برای مشاهده فروشگاه اتو درایو باید جاوااسکریپت مرورگر فعال باشد.
      </div>
    </noscript>
    <script>
      window.__AUTODRIVE_STATIC__ = true;
      window.__STATIC_ROUTE__ = ${JSON.stringify(route)};
    </script>
    <script src="assets/js/demo-data.js"></script>
    <script src="assets/js/app.js"></script>
  </body>
</html>
`;

const buildPageList = (data) => {
  const pages = [...STATIC_PAGES];

  for (const product of data.products || []) {
    pages.push({
      path: `/product/${product.slug}`,
      title: `${product.name} | ${BRAND}`,
      description: product.shortDesc || DEFAULT_DESCRIPTION,
    });
  }
  for (const brand of data.brands || []) {
    pages.push({
      path: `/brands/${brand.slug}`,
      title: `محصولات ${brand.name} | ${BRAND}`,
      description: brand.description || `محصولات برند ${brand.name} در اتو درایو.`,
    });
  }
  for (const order of data.customerOrders || []) {
    pages.push({
      path: `/account/orders/${order.id}`,
      title: `سفارش ${order.orderNumber} | ${BRAND}`,
      description: 'جزئیات سفارش شما در اتو درایو.',
    });
  }

  const seen = new Map();
  for (const page of pages) {
    const file = fileForPath(page.path);
    if (!seen.has(file)) seen.set(file, { ...page, file });
  }
  return [...seen.values()];
};

const README = `AUTO DRIVE — static demo package
================================

فروشگاه اینترنتی «اتو درایو» — نسخه استاتیک (HTML/CSS/JS خالص)
Static demo build of the AUTO DRIVE storefront. No Node.js, no build step,
no server-side code required.

--------------------------------------------------------------
1. WHAT IS INSIDE
--------------------------------------------------------------
index.html                     صفحه اصلی (entry file — open this one)
shop.html                      فروشگاه با فیلترها
product-<slug>.html            یک صفحه جداگانه برای هر محصول
brands.html, brand-<slug>.html برندها و صفحه هر برند
cart.html, checkout.html       سبد خرید و تسویه حساب
order-success.html             تأیید سفارش
about.html, contact.html       درباره ما و تماس با ما
login.html, register.html      ورود و ثبت‌نام
forgot-password.html           بازیابی رمز عبور
reset-password.html            تعیین رمز جدید
account*.html                  پنل کاربری (پروفایل، سفارش‌ها، آدرس‌ها، …)
admin*.html                    پنل مدیریت (داشبورد، محصولات، سفارش‌ها، …)
404.html                       صفحه پیدا نشد

assets/css/app.css             تمام استایل‌ها (یک فایل)
assets/js/app.js               کل اپلیکیشن (React، بسته‌بندی‌شده — بدون npm)
assets/js/demo-data.js         داده‌های دمو (عکس فوری از دیتابیس واقعی)
assets/img/                    تصاویر (hero، بنرها، محصولات) + favicon.svg
assets/fonts/                  فونت وزیرمتن (self-hosted, woff2)

--------------------------------------------------------------
2. EXTERNAL DEPENDENCIES
--------------------------------------------------------------
هیچ. هیچ CDN، فونت آنلاین یا اسکریپت خارجی استفاده نشده است.
Everything (React, React Router, icons, fonts, images) is bundled locally.
The site works completely offline.

--------------------------------------------------------------
3. HOW TO UPLOAD (DirectAdmin, plain HTML hosting)
--------------------------------------------------------------
1. Unzip this file on your computer.
2. Open DirectAdmin → File Manager → the document root of your subdomain,
   usually:  /domains/<subdomain>.example.com/public_html
3. Upload ALL files and folders from inside the ZIP (index.html must sit
   directly in public_html, not inside another folder).
   With FTP: upload the contents, not the parent folder.
4. Make sure file permissions are 644 for files and 755 for folders.
5. Open https://<subdomain>.example.com/ — the storefront loads.

No .htaccess, PHP, database or Node.js is needed. All paths are relative,
so the package also works from a subfolder (example.com/demo/).

--------------------------------------------------------------
4. OPENING WITHOUT A SERVER
--------------------------------------------------------------
Yes — double-click index.html. The bundle is a classic (non-module) script,
so it also runs from file:// with no web server.
Note: in file:// mode the browser may block localStorage on some versions;
the site still works, but the cart/wishlist/login state is kept only in memory.

--------------------------------------------------------------
5. DEMO ACCOUNTS
--------------------------------------------------------------
Customer:  user@autodrive.ir   /  User@12345
Admin:     admin@autodrive.ir  /  Admin@12345

این حساب‌ها فقط برای نمایش هستند و در فایل demo-data.js داخل بسته قرار دارند.

--------------------------------------------------------------
6. WHAT WORKS / WHAT IS SIMULATED
--------------------------------------------------------------
Works: browsing, search, category/brand/vehicle/price filters, sorting,
product pages, quick view, cart (localStorage), coupon codes, checkout form,
order creation, customer panel, admin panel (read-only), all animations,
mobile menu, tabs and responsive layout.

Simulated (no backend in a static demo):
- Login is checked against the two demo accounts above (client-side).
- New orders, cart, wishlist and addresses are stored in the visitor's
  browser (localStorage) — not on a server.
- Admin panel shows real snapshot data but cannot save changes.
- Payment gateway, e-mail and newsletter are not connected.
- Register / password reset forms render but do not submit anywhere.

--------------------------------------------------------------
7. REBUILDING THIS PACKAGE
--------------------------------------------------------------
From the repository (apps/web):
  docker compose -f docker-compose.base44.yml exec -T web node scripts/snapshot-data.mjs
  docker compose -f docker-compose.base44.yml exec -T web node scripts/export-static.mjs
`;

async function rewriteAssetPaths(file, replacer) {
  const original = await readFile(file, 'utf8');
  const next = replacer(original);
  if (next !== original) await writeFile(file, next, 'utf8');
}

async function main() {
  const data = JSON.parse(await readFile(DATA_FILE, 'utf8'));

  console.log('[export] building bundle…');
  await rm(OUT_ROOT, { recursive: true, force: true });
  await build({ configFile: path.join(ROOT, 'vite.static.config.js'), root: ROOT, logLevel: 'warn' });

  console.log('[export] rewriting absolute asset paths to relative ones…');
  await rewriteAssetPaths(path.join(SITE, 'assets/js/app.js'), (code) =>
    code.replace(/(["'`])\/images\//g, '$1assets/img/').replace(/(["'`])\/fonts\//g, '$1assets/fonts/')
  );
  await rewriteAssetPaths(path.join(SITE, 'assets/css/app.css'), (css) =>
    css
      .replace(/url\((['"]?)\/images\//g, 'url($1../img/')
      .replace(/url\((['"]?)\/fonts\//g, 'url($1../fonts/')
  );

  console.log('[export] copying images and fonts…');
  await cp(path.join(ROOT, 'public/images'), path.join(SITE, 'assets/img'), { recursive: true });
  await cp(path.join(ROOT, 'public/fonts'), path.join(SITE, 'assets/fonts'), { recursive: true });
  await writeFile(path.join(SITE, 'assets/img/favicon.svg'), FAVICON, 'utf8');

  console.log('[export] writing demo dataset…');
  const payload = JSON.stringify(data)
    .replace(/\/images\//g, 'assets/img/')
    .replace(/</g, '\\u003c');
  await writeFile(
    path.join(SITE, 'assets/js/demo-data.js'),
    `/* AUTO DRIVE static demo — snapshot of the catalogue (${data.generatedAt}). */\nwindow.__AUTODRIVE_DATA__ = ${payload};\n`,
    'utf8'
  );

  console.log('[export] writing html pages…');
  const pages = buildPageList(data);
  await Promise.all(pages.map((page) => writeFile(path.join(SITE, page.file), htmlFor(page), 'utf8')));
  await writeFile(path.join(SITE, 'README.txt'), README, 'utf8');

  console.log('[export] zipping…');
  const zip = await zipDirectory(SITE, ZIP_FILE);

  console.log(
    `[export] done — ${pages.length} html pages, ${zip.files} files, ` +
      `${(zip.bytes / 1024 / 1024).toFixed(2)} MB\n[export] site: ${path.relative(ROOT, SITE)}\n[export] zip:  ${path.relative(ROOT, ZIP_FILE)}`
  );
}

main().catch((err) => {
  console.error('[export] failed:', err);
  process.exit(1);
});
