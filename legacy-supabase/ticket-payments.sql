create table if not exists public.ticket_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  ticket_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id uuid references public.destinations(id) on delete set null,
  destination_slug text not null,
  destination_name text not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  visit_date date not null,
  adult_count integer not null check (adult_count >= 1),
  child_count integer not null default 0 check (child_count >= 0),
  vehicle_type text not null,
  vehicle_label text not null,
  adult_unit_price integer not null check (adult_unit_price >= 0),
  child_unit_price integer not null check (child_unit_price >= 0),
  vehicle_price integer not null check (vehicle_price >= 0),
  total_amount bigint not null check (total_amount > 0),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  provider_transaction_id text,
  provider_payment_type text,
  payment_deeplink_url text,
  payment_url text,
  payment_expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ticket_orders_user_created_idx
  on public.ticket_orders (user_id, created_at desc);
create index if not exists ticket_orders_destination_date_idx
  on public.ticket_orders (destination_id, visit_date);

alter table public.ticket_orders enable row level security;
grant select on public.ticket_orders to authenticated;
grant all on public.ticket_orders to service_role;

drop policy if exists "Users can view their own ticket orders"
  on public.ticket_orders;
create policy "Users can view their own ticket orders"
on public.ticket_orders
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Admins can view all ticket orders"
  on public.ticket_orders;
create policy "Admins can view all ticket orders"
on public.ticket_orders
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

create table if not exists public.ticket_verifications (
  id uuid primary key default gen_random_uuid(),
  ticket_order_id uuid not null references public.ticket_orders(id) on delete cascade,
  verified_by uuid not null references auth.users(id) on delete restrict,
  verified_at timestamptz not null default now()
);

create index if not exists ticket_verifications_order_date_idx
  on public.ticket_verifications (ticket_order_id, verified_at desc);

alter table public.ticket_verifications enable row level security;
grant select on public.ticket_verifications to authenticated;
grant all on public.ticket_verifications to service_role;

drop policy if exists "Admins can view ticket verifications"
  on public.ticket_verifications;
create policy "Admins can view ticket verifications"
on public.ticket_verifications
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

create or replace function public.register_ticket_verification(
  p_ticket_order_id uuid,
  p_verified_by uuid
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_payment_status text;
  current_visit_date date;
  current_verification_count integer;
begin
  select payment_status, visit_date
  into current_payment_status, current_visit_date
  from public.ticket_orders
  where id = p_ticket_order_id
  for update;

  if not found then
    raise exception 'Ticket order not found.';
  end if;
  if current_payment_status <> 'paid' then
    return -2;
  end if;
  if current_visit_date <> (now() at time zone 'Asia/Jakarta')::date then
    return -3;
  end if;

  select count(*)::integer
  into current_verification_count
  from public.ticket_verifications
  where ticket_order_id = p_ticket_order_id;

  if current_verification_count >= 2 then
    return -1;
  end if;

  insert into public.ticket_verifications (ticket_order_id, verified_by)
  values (p_ticket_order_id, p_verified_by);

  return current_verification_count + 1;
end;
$$;

revoke all on function public.register_ticket_verification(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.register_ticket_verification(uuid, uuid)
  to service_role;

create or replace function public.get_ticket_verification_counts(
  p_ticket_order_ids uuid[]
)
returns table (ticket_order_id uuid, verification_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select verifications.ticket_order_id, count(*)::bigint
  from public.ticket_verifications as verifications
  where verifications.ticket_order_id = any(coalesce(p_ticket_order_ids, array[]::uuid[]))
  group by verifications.ticket_order_id;
$$;

revoke all on function public.get_ticket_verification_counts(uuid[])
  from public, anon, authenticated;
grant execute on function public.get_ticket_verification_counts(uuid[])
  to service_role;
