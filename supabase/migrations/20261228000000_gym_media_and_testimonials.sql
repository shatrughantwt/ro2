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
