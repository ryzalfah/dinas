do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ticket_orders'
      and column_name = 'snap_token'
  ) and not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ticket_orders'
      and column_name = 'payment_deeplink_url'
  ) then
    alter table public.ticket_orders rename column snap_token to payment_deeplink_url;
  elsif not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ticket_orders'
      and column_name = 'payment_deeplink_url'
  ) then
    alter table public.ticket_orders add column payment_deeplink_url text;
  end if;
end
$$;
