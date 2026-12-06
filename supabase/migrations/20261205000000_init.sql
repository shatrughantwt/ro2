-- Shape Squad: schema for blog, store, orders and enquiries.
-- Run with `supabase db reset` locally, or `supabase db push` for a hosted project.

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
--  Profiles (one row per auth user)
-- ─────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Used inside RLS policies. Security definer avoids recursive profile policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_admin
  );
$$;

-- ─────────────────────────────────────────────
--  Blog posts
-- ─────────────────────────────────────────────
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  blurb text not null default '',
  short text not null default '',
  intro jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  icon text not null default 'dumbbell',
  tone smallint not null default 0 check (tone between 0 and 5),
  published boolean not null default true,
  published_at timestamptz not null default now(),
  read_minutes smallint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_published_at_idx on public.posts (published_at desc);
create index posts_category_idx on public.posts (category);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────
--  Store products
-- ─────────────────────────────────────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  audience text not null default 'Unisex' check (audience in ('Men', 'Women', 'Unisex')),
  garment text not null,
  color text not null,
  price integer not null check (price > 0),
  compare_at integer,
  sizes text[] not null default '{}',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index products_category_idx on public.products (category);
create index products_audience_idx on public.products (audience);

-- ─────────────────────────────────────────────
--  Orders (cash on delivery / store pickup requests)
-- ─────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default 'SS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  customer_name text not null,
  phone text not null,
  email text,
  address_line text not null,
  city text not null,
  state text not null,
  pincode text not null,
  notes text,
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'pickup')),
  status text not null default 'new' check (status in ('new', 'confirmed', 'packed', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);

-- ─────────────────────────────────────────────
--  Contact / membership enquiries
-- ─────────────────────────────────────────────
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  interest text,
  message text,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create index messages_created_at_idx on public.messages (created_at desc);

-- ─────────────────────────────────────────────
--  Row level security
-- ─────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.messages enable row level security;

-- profiles: read your own row; admins read and manage all rows
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_admin_update"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- posts: published posts are public; admins manage everything
create policy "posts_public_read"
  on public.posts for select
  to anon, authenticated
  using (published or public.is_admin());

create policy "posts_admin_insert"
  on public.posts for insert
  to authenticated
  with check (public.is_admin());

create policy "posts_admin_update"
  on public.posts for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "posts_admin_delete"
  on public.posts for delete
  to authenticated
  using (public.is_admin());

-- products: active products are public; admins manage everything
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (active or public.is_admin());

create policy "products_admin_insert"
  on public.products for insert
  to authenticated
  with check (public.is_admin());

create policy "products_admin_update"
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_admin_delete"
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- orders: anyone can place one; only admins can read or change them
create policy "orders_public_insert"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "orders_admin_read"
  on public.orders for select
  to authenticated
  using (public.is_admin());

create policy "orders_admin_update"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- messages: anyone can send one; only admins can read or change them
create policy "messages_public_insert"
  on public.messages for insert
  to anon, authenticated
  with check (true);

create policy "messages_admin_read"
  on public.messages for select
  to authenticated
  using (public.is_admin());

create policy "messages_admin_update"
  on public.messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ─────────────────────────────────────────────
--  Grants (RLS still applies)
-- ─────────────────────────────────────────────
grant usage on schema public to anon, authenticated;

grant select on public.posts, public.products to anon, authenticated;
grant insert, update, delete on public.posts, public.products to authenticated;

grant insert on public.orders, public.messages to anon, authenticated;
grant select, update on public.orders, public.messages to authenticated;

grant select, update on public.profiles to authenticated;
