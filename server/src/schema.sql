-- STRIDE SNEAKERS schema (idempotent)

create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  phone text,
  password_hash text not null,
  role text not null default 'customer',
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id serial primary key,
  slug text not null unique,
  title text not null,
  image text,
  sort_order int not null default 0
);

create table if not exists brands (
  id serial primary key,
  slug text not null unique,
  name text not null,
  sort_order int not null default 0
);

create table if not exists products (
  id serial primary key,
  slug text not null unique,
  name text not null,
  brand_id int references brands(id) on delete set null,
  category_id int references categories(id) on delete set null,
  description text,
  material text,
  price int not null,
  compare_price int,
  rating numeric(2, 1) not null default 4.5,
  review_count int not null default 0,
  sold int not null default 0,
  is_new boolean not null default false,
  is_bestseller boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists product_images (
  id serial primary key,
  product_id int not null references products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);

create table if not exists product_colors (
  id serial primary key,
  product_id int not null references products(id) on delete cascade,
  name text not null,
  hex text not null
);

create table if not exists product_sizes (
  id serial primary key,
  product_id int not null references products(id) on delete cascade,
  size text not null,
  stock int not null default 0
);

create table if not exists reviews (
  id serial primary key,
  product_id int not null references products(id) on delete cascade,
  user_id int references users(id) on delete set null,
  author text not null,
  rating int not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists addresses (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  label text,
  full_name text not null,
  phone text not null,
  province text not null,
  city text not null,
  address text not null,
  postal_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id serial primary key,
  number text not null unique,
  user_id int references users(id) on delete set null,
  status text not null default 'pending',
  payment_status text not null default 'unpaid',
  payment_method text not null default 'demo',
  full_name text not null,
  phone text not null,
  email text,
  province text not null,
  city text not null,
  address text not null,
  postal_code text,
  notes text,
  delivery_method text not null default 'standard',
  coupon_code text,
  subtotal int not null default 0,
  discount int not null default 0,
  shipping int not null default 0,
  total int not null default 0,
  tracking_code text,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id serial primary key,
  order_id int not null references orders(id) on delete cascade,
  product_id int references products(id) on delete set null,
  name text not null,
  brand text,
  image text,
  size text,
  color text,
  qty int not null,
  unit_price int not null
);

create table if not exists wishlists (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  product_id int not null references products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists coupons (
  id serial primary key,
  code text not null unique,
  kind text not null default 'percent',
  value int not null,
  min_subtotal int not null default 0,
  active boolean not null default true,
  used int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists newsletter_subscribers (
  id serial primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on products(category_id);
create index if not exists products_brand_idx on products(brand_id);
create index if not exists product_images_product_idx on product_images(product_id);
create index if not exists order_items_order_idx on order_items(order_id);
