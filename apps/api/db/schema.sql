-- AUTO DRIVE — store schema (idempotent)

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name    text NOT NULL,
  last_name     text NOT NULL,
  email         text NOT NULL UNIQUE,
  phone         text,
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token      text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS password_resets (
  token      text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);

CREATE TABLE IF NOT EXISTS categories (
  id          serial PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  description text,
  image       text,
  icon        text,
  sort_order  integer NOT NULL DEFAULT 0,
  is_active   boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS brands (
  id          serial PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  logo_text   text,
  description text,
  country     text,
  is_active   boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS products (
  id            serial PRIMARY KEY,
  slug          text NOT NULL UNIQUE,
  name          text NOT NULL,
  sku           text NOT NULL UNIQUE,
  brand_id      integer REFERENCES brands(id) ON DELETE SET NULL,
  category_id   integer REFERENCES categories(id) ON DELETE SET NULL,
  price         numeric(14, 0) NOT NULL,
  compare_price numeric(14, 0),
  stock         integer NOT NULL DEFAULT 0,
  rating        numeric(2, 1) NOT NULL DEFAULT 0,
  review_count  integer NOT NULL DEFAULT 0,
  image         text,
  gallery       jsonb NOT NULL DEFAULT '[]'::jsonb,
  short_desc    text,
  description   text,
  specs         jsonb NOT NULL DEFAULT '[]'::jsonb,
  badges        jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_featured   boolean NOT NULL DEFAULT false,
  sold_count    integer NOT NULL DEFAULT 0,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vehicles (
  id        serial PRIMARY KEY,
  make      text NOT NULL,
  model     text NOT NULL,
  year_from integer NOT NULL,
  year_to   integer NOT NULL
);

CREATE TABLE IF NOT EXISTS product_vehicles (
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  vehicle_id integer NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, vehicle_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id          serial PRIMARY KEY,
  product_id  integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  rating      integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title       text,
  comment     text NOT NULL,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id              serial PRIMARY KEY,
  order_number    text NOT NULL UNIQUE,
  user_id         uuid REFERENCES users(id) ON DELETE SET NULL,
  first_name      text NOT NULL,
  last_name       text NOT NULL,
  phone           text NOT NULL,
  email           text,
  province        text NOT NULL,
  city            text NOT NULL,
  address         text NOT NULL,
  postal_code     text,
  note            text,
  shipping_method text NOT NULL,
  shipping_cost   numeric(14, 0) NOT NULL DEFAULT 0,
  payment_method  text NOT NULL,
  payment_status  text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  subtotal        numeric(14, 0) NOT NULL,
  discount        numeric(14, 0) NOT NULL DEFAULT 0,
  total           numeric(14, 0) NOT NULL,
  coupon_code     text,
  status          text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  tracking_code   text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1001;

CREATE TABLE IF NOT EXISTS order_items (
  id         serial PRIMARY KEY,
  order_id   integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES products(id) ON DELETE SET NULL,
  name       text NOT NULL,
  sku        text,
  image      text,
  price      numeric(14, 0) NOT NULL,
  quantity   integer NOT NULL
);

CREATE TABLE IF NOT EXISTS cart_items (
  id         serial PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   integer NOT NULL DEFAULT 1,
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS wishlist (
  id         serial PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS addresses (
  id          serial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       text NOT NULL,
  recipient   text NOT NULL,
  phone       text NOT NULL,
  province    text NOT NULL,
  city        text NOT NULL,
  address     text NOT NULL,
  postal_code text,
  is_default  boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS coupons (
  id           serial PRIMARY KEY,
  code         text NOT NULL UNIQUE,
  type         text NOT NULL CHECK (type IN ('percent', 'fixed')),
  value        numeric(14, 0) NOT NULL,
  min_subtotal numeric(14, 0) NOT NULL DEFAULT 0,
  max_discount numeric(14, 0),
  is_active    boolean NOT NULL DEFAULT true,
  expires_at   timestamptz,
  usage_limit  integer,
  used_count   integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS banners (
  id         serial PRIMARY KEY,
  title      text NOT NULL,
  subtitle   text,
  text       text,
  image      text,
  cta_label  text,
  cta_link   text,
  position   text NOT NULL DEFAULT 'promo',
  is_active  boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id         serial PRIMARY KEY,
  email      text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id         serial PRIMARY KEY,
  name       text NOT NULL,
  email      text NOT NULL,
  subject    text,
  message    text NOT NULL,
  is_read    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key   text PRIMARY KEY,
  value jsonb NOT NULL
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);
CREATE INDEX IF NOT EXISTS products_brand_idx ON products(brand_id);
CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews(product_id);
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
