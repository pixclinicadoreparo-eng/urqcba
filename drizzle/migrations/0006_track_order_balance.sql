drop function if exists public.track_order(bigint, text);

create or replace function public.track_order(_number bigint, _phone text)
 returns table(
  number bigint,
  status text,
  device_type text,
  brand text,
  model text,
  final_cost numeric,
  deposit numeric,
  warranty_days integer,
  received_at timestamp with time zone,
  updated_at timestamp with time zone
)
 language sql
 stable
 security definer
 set search_path = 'public'
as $$
  select o.number, o.status, o.device_type, o.brand, o.model,
         o.final_cost, o.deposit, o.warranty_days, o.received_at, o.updated_at
  from public.service_orders o
  join public.clients c on c.id = o.client_id
  where o.number = _number
    and length(regexp_replace(coalesce(_phone, ''), '\\D', '', 'g')) >= 6
    and right(regexp_replace(coalesce(c.phone, ''), '\\D', '', 'g'), 6) = right(regexp_replace(coalesce(_phone, ''), '\\D', '', 'g'), 6)
$$;

revoke execute on function public.track_order(bigint, text) from public;
grant execute on function public.track_order(bigint, text) to anon, authenticated, service_role;