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
