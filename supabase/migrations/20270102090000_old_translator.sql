create table if not exists public.old_translator_requests (
  id uuid primary key default gen_random_uuid(),
  utc_day date not null,
  ip_hash text not null,
  cache_key text not null,
  reserved numeric not null check (reserved > 0),
  expires_at timestamptz not null,
  cost numeric check (cost >= 0),
  result jsonb
);
alter table public.old_translator_requests enable row level security;
revoke all on public.old_translator_requests from public, anon, authenticated;
create index if not exists old_translator_day on public.old_translator_requests (utc_day);
create index if not exists old_translator_cache on public.old_translator_requests (cache_key) where result is not null;

create or replace function public.old_translator_reserve(
  p_ip text, p_key text, p_hold numeric, p_limit numeric
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'UTC')::date;
  cached jsonb;
  spent numeric;
  charged integer;
  attempts integer;
  ticket uuid;
begin
  perform pg_advisory_xact_lock(417, 1);
  update public.old_translator_requests set ip_hash = '' where ip_hash <> '' and utc_day <= today - 2;
  select result into cached from public.old_translator_requests
    where cache_key = p_key and result is not null limit 1;
  if found then return jsonb_build_object('cached', cached); end if;
  select coalesce(sum(coalesce(cost, reserved)), 0),
    count(*) filter (where ip_hash = p_ip and (cost is null or cost > 0)),
    count(*) filter (where ip_hash = p_ip)
    into spent, charged, attempts from public.old_translator_requests
    where utc_day = today;
  if charged >= 20 or attempts >= 60 then return '{"reason":"ip_limit"}'; end if;
  if spent + p_hold > p_limit then return '{"reason":"daily_limit"}'; end if;
  insert into public.old_translator_requests (utc_day, ip_hash, cache_key, reserved, expires_at)
    values (today, p_ip, p_key, p_hold, clock_timestamp() + interval '90 seconds')
    returning id into ticket;
  return jsonb_build_object('id', ticket);
end;
$$;

create or replace function public.old_translator_finish(p_id uuid, p_cost numeric, p_result jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.old_translator_requests set cost = p_cost, result = p_result
    where id = p_id and cost is null;
  return found or exists (select 1 from public.old_translator_requests where id = p_id and cost = p_cost);
end;
$$;

revoke all on function public.old_translator_reserve(text,text,numeric,numeric), public.old_translator_finish(uuid,numeric,jsonb) from public, anon, authenticated;
grant execute on function public.old_translator_reserve(text,text,numeric,numeric), public.old_translator_finish(uuid,numeric,jsonb) to service_role;
