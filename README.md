# MAJORI — Premium Leather Goods Store

فروشگاه اینترنتی چرم لوکس ماجوری: Next.js 15 (App Router) + Prisma + SQLite، کاملاً راست‌به‌چپ و فارسی.

## Stack

- **Next.js 15** (App Router, React 19, TypeScript) — storefront + admin + API routes in one app
- **Tailwind CSS 3** with the brand design tokens in `tailwind.config.ts`
- **Prisma 6 + SQLite** (`prisma/schema.prisma`, local file `prisma/dev.db`)
- **Auth**: JWT session cookie (`jose`) + `bcryptjs` password hashing, roles `CUSTOMER` / `ADMIN`
- **Fonts**: self-hosted Vazirmatn (variable) + Cormorant Garamond in `public/fonts`

## Running locally (Base44 sandbox)

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

The container uses the plain `node:22` image with the repo bind-mounted at `/app`, and on start runs:

```bash
npm install
npx prisma generate
npx prisma db push
npm run seed        # idempotent demo catalogue
npm run dev         # next dev -H 0.0.0.0 -p 3000
```

Open <http://localhost:3000>. Hot reload works through the bind mount (polling is enabled for the sandbox).

### Demo accounts

| Role     | Email             | Password       |
| -------- | ----------------- | -------------- |
| Admin    | admin@majori.ir   | admin1234      |
| Customer | sara@example.com  | customer1234   |

Coupons: `WELCOME10` (10% off, min 2,000,000) and `MAJORI200` (200,000 off, min 3,000,000).

## Project layout

```
prisma/            schema + seed (20 products, 9 categories, blog, hero slides, banners)
src/app/(store)/   storefront (home, shop, product, cart, checkout, account, wishlist, search, blog, about, contact)
src/app/admin/     admin dashboard (analytics, products, categories, orders, customers, content, subscribers)
src/app/api/       REST handlers (auth, orders, wishlist, reviews, coupons, newsletter, admin CRUD, upload)
src/components/    design-system primitives, layout, product, home, account, admin, shop, checkout
src/lib/           prisma client, auth helpers, formatting (Persian digits/prices/dates), constants
```

## Notes

- Prices are stored as integers in **Toman** and rendered with Persian digits.
- The cart and wishlist persist in `localStorage`; for signed-in customers the wishlist is also stored in the database.
- Checkout recomputes every price, stock level, coupon and shipping cost **on the server** (`/api/orders`) — the client total is only a preview.
- Online card payment is not configured. Checkout offers cash-on-delivery and the order is stored as `UNPAID`; the gateway block is a clearly marked placeholder.
- Admin uploads are written to `public/uploads/` (gitignored).
- `AUTH_SECRET` comes from `.env.base44-defaults` for development; set a real value in the Secrets dashboard for production.
