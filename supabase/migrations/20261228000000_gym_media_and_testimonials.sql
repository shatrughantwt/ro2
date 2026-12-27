create table public.gym_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  media_type text not null check (media_type in ('image', 'video')),
  url text not null,
  alt_text text not null default '',
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quote text not null,
  detail text not null default '',
  image_url text not null default '',
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gym_media enable row level security;
alter table public.testimonials enable row level security;

create policy "Visible gym media is public; admins can read all"
  on public.gym_media for select to anon, authenticated
  using (visible or public.is_admin());
create policy "Admins manage gym media"
  on public.gym_media for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "Visible testimonials are public; admins can read all"
  on public.testimonials for select to anon, authenticated
  using (visible or public.is_admin());
create policy "Admins manage testimonials"
  on public.testimonials for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant select on public.gym_media, public.testimonials to anon, authenticated;
grant insert, update, delete on public.gym_media, public.testimonials to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 104857600, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'video/mp4', 'video/webm', 'video/quicktime'
])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins upload site media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());
create policy "Admins update site media"
  on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and public.is_admin())
  with check (bucket_id = 'site-media' and public.is_admin());
create policy "Admins delete site media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

alter table public.profiles add column role text;
alter table public.profiles add column active boolean not null default false;
alter table public.profiles add constraint profiles_role_check
  check (role is null or role in ('super_admin', 'blog_editor', 'shop_manager', 'gym_editor'));
update public.profiles set role = 'super_admin', active = true where is_admin;
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;
drop policy if exists "profiles_update_own_name" on public.profiles;
create policy "profiles_update_own_name" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin and active); $$;

create or replace function public.can_manage(scope text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active
      and (p.role = 'super_admin' or
        (scope = 'blog' and p.role = 'blog_editor') or
        (scope = 'shop' and p.role = 'shop_manager') or
        (scope = 'gym' and p.role = 'gym_editor'))
  );
$$;

drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read" on public.posts for select to anon, authenticated
  using (published or public.can_manage('blog'));
drop policy if exists "posts_admin_insert" on public.posts;
create policy "posts_admin_insert" on public.posts for insert to authenticated
  with check (public.can_manage('blog'));
drop policy if exists "posts_admin_update" on public.posts;
create policy "posts_admin_update" on public.posts for update to authenticated
  using (public.can_manage('blog')) with check (public.can_manage('blog'));
drop policy if exists "posts_admin_delete" on public.posts;
create policy "posts_admin_delete" on public.posts for delete to authenticated
  using (public.can_manage('blog'));

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select to anon, authenticated
  using (active or public.can_manage('shop'));
drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert" on public.products for insert to authenticated
  with check (public.can_manage('shop'));
drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update" on public.products for update to authenticated
  using (public.can_manage('shop')) with check (public.can_manage('shop'));
drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete" on public.products for delete to authenticated
  using (public.can_manage('shop'));

drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read" on public.orders for select to authenticated
  using (public.can_manage('shop'));
drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders for update to authenticated
  using (public.can_manage('shop')) with check (public.can_manage('shop'));
drop policy if exists "messages_admin_read" on public.messages;
create policy "messages_admin_read" on public.messages for select to authenticated
  using (public.can_manage('gym'));
drop policy if exists "messages_admin_update" on public.messages;
create policy "messages_admin_update" on public.messages for update to authenticated
  using (public.can_manage('gym')) with check (public.can_manage('gym'));

drop policy if exists "Admins manage gym media" on public.gym_media;
drop policy if exists "Visible gym media is public; admins can read all" on public.gym_media;
create policy "Visible gym media is public; admins can read all" on public.gym_media for select to anon, authenticated
  using (visible or public.can_manage('gym'));
create policy "Admins manage gym media" on public.gym_media for all to authenticated
  using (public.can_manage('gym')) with check (public.can_manage('gym'));
drop policy if exists "Admins manage testimonials" on public.testimonials;
drop policy if exists "Visible testimonials are public; admins can read all" on public.testimonials;
create policy "Visible testimonials are public; admins can read all" on public.testimonials for select to anon, authenticated
  using (visible or public.can_manage('gym'));
create policy "Admins manage testimonials" on public.testimonials for all to authenticated
  using (public.can_manage('gym')) with check (public.can_manage('gym'));

drop policy if exists "Blog admins can upload images" on storage.objects;
create policy "Blog admins can upload images" on storage.objects for insert to authenticated
  with check (bucket_id = 'blog-images' and public.can_manage('blog'));
drop policy if exists "Admins upload site media" on storage.objects;
drop policy if exists "Admins list site media" on storage.objects;
create policy "Admins list site media" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (public.can_manage('gym') or public.can_manage('blog') or public.can_manage('shop')));
create policy "Admins upload site media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (public.can_manage('gym') or public.can_manage('blog') or public.can_manage('shop')));
drop policy if exists "Admins update site media" on storage.objects;
create policy "Admins update site media" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and (public.can_manage('gym') or public.can_manage('blog') or public.can_manage('shop')))
  with check (bucket_id = 'site-media' and (public.can_manage('gym') or public.can_manage('blog') or public.can_manage('shop')));
drop policy if exists "Admins delete site media" on storage.objects;
create policy "Admins delete site media" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (public.can_manage('gym') or public.can_manage('blog') or public.can_manage('shop')));
