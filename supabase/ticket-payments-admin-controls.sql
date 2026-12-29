create table if not exists public.destination_payment_settings (
  destination_id uuid primary key
    references public.destinations(id) on delete cascade,
  qris_static_payload text not null
    check (length(qris_static_payload) between 1 and 2000),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.destination_payment_settings enable row level security;
revoke all on table public.destination_payment_settings
  from public, anon, authenticated;
grant all on table public.destination_payment_settings to service_role;

alter table public.ticket_orders
  add column if not exists manual_payment_confirmed_by uuid
    references auth.users(id) on delete set null,
  add column if not exists manual_payment_confirmed_at timestamptz,
  add column if not exists manual_payment_confirmation_note text,
  add column if not exists manual_payment_reference text;

create or replace function public.confirm_ticket_payment_manually(
  p_ticket_order_id uuid,
  p_admin_id uuid,
  p_confirmation_note text,
  p_payment_reference text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_payment_status text;
  confirmation_note text := btrim(coalesce(p_confirmation_note, ''));
  payment_reference text := nullif(btrim(coalesce(p_payment_reference, '')), '');
begin
  if p_ticket_order_id is null
    or p_admin_id is null
    or length(confirmation_note) < 10
    or length(confirmation_note) > 1000
    or length(coalesce(payment_reference, '')) > 200
  then
    raise exception 'Invalid manual payment confirmation.';
  end if;

  select payment_status
  into current_payment_status
  from public.ticket_orders
  where id = p_ticket_order_id
  for update;

  if not found then
    return 'not_found';
  end if;
  if current_payment_status = 'paid' then
    return 'already_paid';
  end if;
  if current_payment_status not in ('pending', 'failed') then
    return 'not_eligible';
  end if;

  update public.ticket_orders
  set payment_status = 'paid',
      paid_at = now(),
      updated_at = now(),
      manual_payment_confirmed_by = p_admin_id,
      manual_payment_confirmed_at = now(),
      manual_payment_confirmation_note = confirmation_note,
      manual_payment_reference = payment_reference
  where id = p_ticket_order_id;

  return 'paid';
end;
$$;

revoke all on function public.confirm_ticket_payment_manually(uuid, uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.confirm_ticket_payment_manually(uuid, uuid, text, text)
  to service_role;
