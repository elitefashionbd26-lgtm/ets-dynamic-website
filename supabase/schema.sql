-- ============================================
-- Elite Tech Solution — Supabase schema
-- Supabase Dashboard → SQL Editor → New query-তে
-- পুরো ফাইলটি copy করে Run করুন।
-- ============================================

-- ---------- categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ---------- profiles (admin flag) ----------
-- Supabase Auth-এর user-এর সঙ্গে 1:1। is_admin=true হলেই admin।
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories (id) on delete set null,
  price_bdt integer not null check (price_bdt >= 0),
  image_url text,
  description text,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_slug_idx on public.products (slug);
create index if not exists products_active_idx on public.products (is_active);

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  mobile text not null,
  address text not null,
  delivery_area text not null check (delivery_area in ('inside', 'outside')),
  delivery_charge integer not null default 0 check (delivery_charge >= 0),
  subtotal integer not null check (subtotal >= 0),
  total integer not null check (total >= 0),
  payment_method text not null check (payment_method in ('COD', 'bKash', 'Nagad')),
  txn_id text,
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------- order_items (দামের snapshot) ----------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  price_bdt integer not null check (price_bdt >= 0),
  qty integer not null check (qty > 0),
  created_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- ============================================
-- Row Level Security (RLS) — সব table-এ ON
-- ============================================
alter table public.categories enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Admin চেনার নিয়ম: নিজের profiles row-এ is_admin = true
-- (এই check-টি policy-র ভেতরে চলে; browser-এ service_role key লাগে না।)

-- ---------- categories policies ----------
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read"
  on public.categories for select using (true);

drop policy if exists "categories: admin write" on public.categories;
create policy "categories: admin write"
  on public.categories for all
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- ---------- profiles policies ----------
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
  on public.profiles for select using (auth.uid() = id);

-- নতুন admin বানাতে (README ধাপ ৪) SQL Editor থেকে সরাসরি insert করতে হয়,
-- কারণ browser থেকে নিজের is_admin নিজে বদলানো যাবে না — এটাই নিরাপত্তা।

-- ---------- products policies ----------
drop policy if exists "products: public read active" on public.products;
create policy "products: public read active"
  on public.products for select using (is_active = true);

drop policy if exists "products: admin read all" on public.products;
create policy "products: admin read all"
  on public.products for select
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

drop policy if exists "products: admin write" on public.products;
create policy "products: admin write"
  on public.products for all
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- ---------- orders policies ----------
-- কাস্টমার (anon) শুধু অর্ডার দিতে পারবে — পড়তে পারবে না।
drop policy if exists "orders: anon insert" on public.orders;
create policy "orders: anon insert"
  on public.orders for insert with check (true);

drop policy if exists "orders: admin read" on public.orders;
create policy "orders: admin read"
  on public.orders for select
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update"
  on public.orders for update
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from public.profiles where id = auth.uid() and is_admin));

-- ---------- order_items policies ----------
drop policy if exists "order_items: anon insert" on public.order_items;
create policy "order_items: anon insert"
  on public.order_items for insert with check (true);

drop policy if exists "order_items: admin read" on public.order_items;
create policy "order_items: admin read"
  on public.order_items for select
  using (exists (select 1 from public.profiles where id = auth.uid() and is_admin));
