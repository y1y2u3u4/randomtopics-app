begin;
create table public.goal_cards (
  id text primary key check (id ~ '^[0-9a-f]{32}$'),
  edit_hash text not null check (length(edit_hash) = 64),
  data jsonb not null,
  version integer not null default 1,
  expires_at timestamptz not null default greatest(now() + interval '400 days', timestamptz '2028-03-01 00:00:00+00')
);
create index goal_cards_expiry on public.goal_cards(expires_at);
alter table public.goal_cards enable row level security;
revoke all on public.goal_cards from public, anon, authenticated;
grant select, insert, update, delete on public.goal_cards to service_role;

create function public.goal_card(p_action text, p_id text, p_hash text, p_data jsonb, p_version int)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  result jsonb;
begin
  delete from public.goal_cards where expires_at <= now();
  if p_action = 'create' then
    insert into public.goal_cards(id, edit_hash, data) values(p_id, p_hash, p_data);
  elsif p_action = 'update' then
    update public.goal_cards set data = p_data, version = version + 1
      where id = p_id and edit_hash = p_hash and version = p_version;
    if not found then
      if exists(select from public.goal_cards where id = p_id and edit_hash = p_hash) then
        return '{"status":409}';
      end if;
      return '{"status":403}';
    end if;
  elsif p_action <> 'read' then
    return '{"status":400}';
  end if;
  select jsonb_build_object('card', data, 'version', version, 'editor', coalesce(edit_hash = p_hash, false))
    into result from public.goal_cards where id = p_id;
  return coalesce(result, '{"status":404}'::jsonb);
end;
$$;
revoke all on function public.goal_card(text,text,text,jsonb,int) from public, anon, authenticated;
grant execute on function public.goal_card(text,text,text,jsonb,int) to service_role;
commit;
