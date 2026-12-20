# PaperNest — engineering notes

Non-obvious things a future session needs; manifests and README cover the rest.

## Running here

- Compose project: `docker compose -f docker-compose.base44.yml up -d`. The `web` service runs
  `npm install → prisma db push → prisma generate → node prisma/seed.mjs → next dev` on every boot.
- Use the **full** `node:22-bookworm` image, not `-slim`: Prisma's schema engine needs OpenSSL, and the slim image
  fails `db push` with "Schema engine error" / "failed to detect libssl".
- `prisma/seed.mjs` is idempotent (`upsert` with `update: {}`), so admin edits survive restarts. Product/category
  image paths are seeded as `*.jpg` photos under `public/images/**` (Unsplash licence, downloaded at 1000×1000
  for products and 1200×825 / 1400×960 for hero slides and promo banners).
- Node dependencies live in the `node_modules` named volume and `.next` in `next_cache`; the source is bind-mounted.
- Type check inside the container: `docker compose ... exec -T web npx tsc --noEmit`. Ignore stale errors coming
  from `.next/types/validator.ts` (regenerated when the dev server compiles the route).

## Preview-specific behaviour

- **Server Actions**: Next validates the request `Origin`. Behind the preview proxy the browser origin is
  `https://3000-<BASE44_PUBLIC_HOST_SUFFIX>`, so `next.config.ts` appends it (plus `*.<BASE44_SANDBOX_HOST_DOMAIN>`
  for the rotating sandbox host) to `experimental.serverActions.allowedOrigins` and `allowedDevOrigins`. Without this
  every server action fails with "Invalid Server Actions request".
- **Cookies**: `lib/auth.ts` and `lib/cart.ts` use `SameSite=None; Secure` only when
  `BASE44_PREVIEW_MODE === "1"` (the preview is a cross-site iframe); otherwise `Lax`. Do not hardcode the flag.
- **`"use server"` files may only export async functions.** Keep constants (e.g. `lib/provinces.ts`) out of
  `lib/actions/*` — exporting one breaks the whole route with "A 'use server' file can only export async functions".

## Data model / behaviour worth knowing

- Cart is server-side: a guest gets a `pn_cart` cookie token; on login the guest cart is merged into the user cart.
  Totals, coupon discounts and shipping are always recomputed on the server (`lib/cart.ts`, `lib/actions/checkout.ts`).
- `Product.searchText` holds the Persian-normalised name/subtitle/category/brand/colours; `/api/search` and the
  catalog query it with `contains`. Re-save a product through the admin form to rebuild it after changing the
  normaliser.
- Product variants are single-select ("رنگ" chips and "بسته" chips in one group); the cart stores the variant
  *value* and derives the price delta from `ProductVariant.priceDelta`.
- Payments are intentionally pending — no gateway is connected and nothing simulates a successful payment.
- Demo orders seeded for the dashboard have `note: "سفارش نمونه..."` and payment status PENDING.

## Verifying

- Guest flows: home → catalog filter → product → add to cart → cart → checkout (5 steps) → order confirmation.
- Auth: sign in at `/login` (seeded accounts above); `/admin` and `/account` redirect to `/login` when signed out.
- `preview_execute_code` note: `navigate()` does not re-render query-string-only routes reliably; click real links
  instead, and allow ~6-10s for a route's first dev compile.
