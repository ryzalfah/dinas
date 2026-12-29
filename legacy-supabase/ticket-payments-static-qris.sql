alter table public.ticket_orders
  add column if not exists payment_expires_at timestamptz;

create unique index if not exists ticket_orders_static_pending_amount_uidx
  on public.ticket_orders (total_amount)
  where payment_status = 'pending'
    and provider_payment_type = 'qris-gopay-static';

create table if not exists public.ticket_payment_notifications (
  notification_id text primary key check (length(notification_id) between 8 and 200),
  notification_text_hash text not null check (notification_text_hash ~ '^[0-9a-f]{64}$'),
  matched_ticket_order_id uuid references public.ticket_orders(id) on delete set null,
  received_at timestamptz not null default now()
);

alter table public.ticket_payment_notifications enable row level security;
revoke all on table public.ticket_payment_notifications from public, anon, authenticated;
grant all on table public.ticket_payment_notifications to service_role;

create or replace function public.confirm_static_qris_payment(
  p_notification_id text,
  p_amount bigint,
  p_notification_text_hash text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_notification_id text;
  target_order_id uuid;
begin
  if p_notification_id is null
    or length(p_notification_id) < 8
    or length(p_notification_id) > 200
    or p_amount is null
    or p_amount <= 0
    or p_notification_text_hash is null
    or p_notification_text_hash !~ '^[0-9a-f]{64}$'
  then
    raise exception 'Invalid QRIS notification.';
  end if;

  select id
  into target_order_id
  from public.ticket_orders
  where total_amount = p_amount
    and payment_status = 'pending'
    and provider_payment_type = 'qris-gopay-static'
    and payment_expires_at > now()
  for update;

  if target_order_id is null then
    return 'ignored';
  end if;

  insert into public.ticket_payment_notifications (
    notification_id,
    notification_text_hash
  )
  values (p_notification_id, p_notification_text_hash)
  on conflict (notification_id) do nothing
  returning notification_id into inserted_notification_id;

  if inserted_notification_id is null then
    return 'duplicate';
  end if;

  update public.ticket_orders
  set payment_status = 'paid',
      paid_at = now(),
      updated_at = now()
  where id = target_order_id
    and payment_status = 'pending';

  if not found then
    return 'ignored';
  end if;

  update public.ticket_payment_notifications
  set matched_ticket_order_id = target_order_id
  where notification_id = p_notification_id;

  return 'paid';
end;
$$;

revoke all on function public.confirm_static_qris_payment(text, bigint, text)
  from public, anon, authenticated;
grant execute on function public.confirm_static_qris_payment(text, bigint, text)
  to service_role;
