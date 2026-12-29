create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text,
  address text not null,
  image_url text,
  ticket_price_adult integer not null check (ticket_price_adult >= 0),
  ticket_price_child integer not null check (ticket_price_child >= 0),
  vehicle_prices jsonb not null default
    '[{"value":"motor","label":"Motor","price":5000},{"value":"mobil","label":"Mobil","price":10000},{"value":"bus","label":"Bus","price":25000},{"value":"sepeda","label":"Sepeda","price":3000}]'::jsonb,
  contact_phone text,
  contact_email text,
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  opening_hours text,
  facilities text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.destinations
  add column if not exists image_urls text[] not null default '{}';

alter table public.destinations
  add column if not exists vehicle_prices jsonb not null default
    '[{"value":"motor","label":"Motor","price":5000},{"value":"mobil","label":"Mobil","price":10000},{"value":"bus","label":"Bus","price":25000},{"value":"sepeda","label":"Sepeda","price":3000}]'::jsonb;

alter table public.destinations
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists tiktok_url text;

alter table public.destinations enable row level security;

grant select on public.destinations to anon, authenticated;
grant insert, update, delete on public.destinations to authenticated;

create table if not exists public.visitor_counts (
  destination_id uuid not null references public.destinations(id) on delete cascade,
  visit_date date not null,
  visitor_count integer not null check (visitor_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (destination_id, visit_date)
);

alter table public.visitor_counts enable row level security;

grant select on public.visitor_counts to anon, authenticated;
grant insert, update on public.visitor_counts to authenticated;

drop policy if exists "Anyone can view visitor counts"
  on public.visitor_counts;
create policy "Anyone can view visitor counts"
on public.visitor_counts
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert visitor counts"
  on public.visitor_counts;
create policy "Admins can insert visitor counts"
on public.visitor_counts
for insert
to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can update visitor counts"
  on public.visitor_counts;
create policy "Admins can update visitor counts"
on public.visitor_counts
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Anyone can view active destinations"
  on public.destinations;
create policy "Anyone can view active destinations"
on public.destinations
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Admins can view all destinations"
  on public.destinations;
create policy "Admins can view all destinations"
on public.destinations
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can insert destinations"
  on public.destinations;
create policy "Admins can insert destinations"
on public.destinations
for insert
to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can update destinations"
  on public.destinations;
create policy "Admins can update destinations"
on public.destinations
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can delete destinations"
  on public.destinations;
create policy "Admins can delete destinations"
on public.destinations
for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

create or replace function public.set_destination_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_destination_updated_at
  on public.destinations;
create trigger set_destination_updated_at
before update on public.destinations
for each row
execute function public.set_destination_updated_at();

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'destination-images',
  'destination-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can upload destination images"
  on storage.objects;
create policy "Admins can upload destination images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);

drop policy if exists "Admins can update destination images"
  on storage.objects;
create policy "Admins can update destination images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
)
with check (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);

drop policy if exists "Admins can delete destination images"
  on storage.objects;
create policy "Admins can delete destination images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);
