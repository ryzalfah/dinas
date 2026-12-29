create table if not exists public.visitor_counts (
  destination_id uuid not null
    references public.destinations(id)
    on delete cascade,
  visit_date date not null,
  visitor_count integer not null
    check (visitor_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (destination_id, visit_date)
);

alter table public.visitor_counts
  add column if not exists report_data jsonb;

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
