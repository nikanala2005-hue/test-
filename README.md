# PaperNest — کاغذ و لوازم تحریر

A complete Persian (RTL) stationery e-commerce platform: storefront, catalog with filters and search, product
pages, cart, multi-step checkout, accounts, wishlist, blog and a full admin dashboard.

Built with **Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Prisma · PostgreSQL**.

---

## Running locally

The app runs in Docker (database included):

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

Then open <http://localhost:3000>. The `web` service installs dependencies, pushes the Prisma schema, seeds demo
data (idempotent) and starts `next dev` with hot reload.

```bash
docker compose -f docker-compose.base44.yml logs -f web     # logs
docker compose -f docker-compose.base44.yml down            # stop
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| مدیر (admin) | `admin@papernest.ir` | `PaperNest@1404` |
| مشتری (customer) | `sara@example.com` | `Demo@1404` |

Admin credentials come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (see `.env.base44-defaults`); change them
before a real launch. The admin panel lives at `/admin`.

## What is implemented

- **Storefront** — announcement bar, sticky header with live search suggestions, mega menu, mobile drawer, hero
  slider, category carousel, promo banners, new arrivals, best sellers, seasonal collections, timed special offers,
  customer reviews, newsletter, footer.
- **Catalog** — `/products` with category, brand, price, colour, availability, discount and rating filters, five
  sort orders, active-filter chips, pagination, mobile filter drawer. Persian-aware search (`ی/ي`, `ک/ك`,
  Persian digits, ZWNJ) backed by a normalised `searchText` column.
- **Product page** — gallery with zoom and lightbox, variants (colour / pack), quantity, add to cart, quick buy,
  wishlist, specs, shipping and return notes, reviews with a real submit form, related products, recently viewed,
  Product JSON-LD.
- **Cart** — DB-backed cart for guests (cookie token) and signed-in users (merged on login), cart drawer, cart page,
  quantity updates, coupon codes, free-shipping threshold, savings.
- **Checkout** — five Persian steps (customer → address → shipping → payment → review), server-side Zod validation,
  stock re-check, coupon re-validation, order + items + payment record, tracking code, confirmation page.
- **Auth & account** — register, login, logout, password reset (email + mobile verification), profile, password
  change, saved addresses, order history and order detail, wishlist.
- **Admin** — dashboard analytics (revenue, orders, customers, products, 14-day chart, best sellers, low stock),
  product CRUD with image upload, categories, brands, orders (status/payment updates, CSV export), customers,
  homepage content (hero slides, banners, campaigns), newsletter subscribers, blog.
- **SEO** — per-page metadata and canonicals, Open Graph, product/article/store structured data, sitemap and robots.
- **Content pages** — about, FAQ, contact, buying guide, shipping & payment, returns, terms, careers, partnership,
  order tracking, blog.

## Payments

No online gateway is connected. Orders are created with payment status **در انتظار** and the checkout offers
"پرداخت هنگام تحویل / هماهنگی تلفنی"; the online option is visibly disabled. Nothing simulates a successful
payment. `Payment` records are written with provider `pending-gateway` / `cash-on-delivery` so a real gateway can be
wired in later without schema changes.

## Product imagery

Product, hero and promo artwork is a **custom SVG illustration set** in `public/images/**` — one cohesive style with
the brand palette, so every card renders crisp at any size and no external image host can break. Admin uploads go to
`public/uploads` (gitignored).

## Project layout

```
app/                 routes (storefront, account, admin, api)
components/          layout, home, product, cart, checkout, account, admin, ui
lib/                 prisma, auth (JWT session), cart, actions (server actions), formatting, search normalisation
prisma/schema.prisma entities: users, products, categories, brands, images, variants, carts, orders, payments,
                     addresses, wishlists, reviews, coupons, campaigns, hero slides, banners, blog, newsletter
prisma/seed.mjs      idempotent demo data (48 products, 8 categories, 8 brands, orders, reviews, posts, coupons)
```

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection (provided by compose) |
| `AUTH_SECRET` | JWT signing key for sessions — **set a real value in production** |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Seed credentials for the admin account |
| `BASE44_PREVIEW_MODE`, `BASE44_PUBLIC_HOST_SUFFIX`, `BASE44_SANDBOX_HOST_DOMAIN` | Preview-only origin/cookie handling (see `AGENTS.md`) |
