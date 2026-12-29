begin;
create table if not exists public.phone_down_rooms (
  id text primary key check (id ~ '^[0-9a-f]{32}$'),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz,
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index if not exists phone_down_expiry on public.phone_down_rooms(expires_at);
create table if not exists public.phone_down_players (
  room_id text references public.phone_down_rooms on delete cascade,
  token_hash text check (token_hash ~ '^[0-9a-f]{64}$'),
  seat int not null check (seat between 1 and 20),
  nickname varchar(24) not null,
  last_seen timestamptz not null default now(),
  out_at timestamptz,
  out_reason text check (out_reason in ('hidden','motion','disconnect')),
  primary key (room_id, token_hash),
  unique (room_id, seat)
);
alter table public.phone_down_rooms enable row level security;
alter table public.phone_down_players enable row level security;
revoke all on public.phone_down_rooms, public.phone_down_players from public, anon, authenticated;
grant all on public.phone_down_rooms, public.phone_down_players to service_role;

create or replace function public.phone_down_cleanup() returns trigger language plpgsql as $$
begin
  delete from public.phone_down_rooms where expires_at <= now();
  return null;
end;
$$;
drop trigger if exists phone_down_expire on public.phone_down_rooms;
create trigger phone_down_expire before insert on public.phone_down_rooms
  for each statement execute function public.phone_down_cleanup();

create or replace function public.phone_down_play(rid text, secret text, action text,
  player_name text default null, reason text default null)
returns jsonb language plpgsql as $$
declare
  room public.phone_down_rooms;
  me int;
  stamp timestamptz;
  players jsonb;
  outs jsonb;
  first_out timestamptz;
begin
  if action is null or action not in ('create','join','state','heartbeat','start','out')
     or (action = 'out' and coalesce(reason,'') not in ('hidden','motion')) then
    return jsonb_build_object('error','Invalid request.');
  end if;
  if action = 'create' then
    insert into public.phone_down_rooms(id) values (rid) on conflict do nothing;
  end if;
  select * into room from public.phone_down_rooms where id = rid for update;
  stamp := date_trunc('milliseconds', clock_timestamp());
  if room.id is null or room.expires_at <= stamp then
    return jsonb_build_object('error','Table missing or expired.');
  end if;

  if stamp >= room.started_at then
    update public.phone_down_players set out_at = last_seen + interval '10 seconds', out_reason = 'disconnect'
      where room_id = rid and out_at is null and last_seen < stamp - interval '10 seconds';
  end if;
  select seat into me from public.phone_down_players where room_id = rid and token_hash = secret;
  if me is null and action in ('create','join') and room.started_at is null then
    select count(*) + 1 into me from public.phone_down_players where room_id = rid;
    if me > 20 then return jsonb_build_object('error','This table is full.'); end if;
    insert into public.phone_down_players(room_id,token_hash,seat,nickname,last_seen)
      values (rid,secret,me,coalesce(nullif(trim(player_name),''),'Guest ' || me),stamp);
  elsif me is null then
    if action = 'join' then return jsonb_build_object('error','This round has already started.'); end if;
    return jsonb_build_object('error','Join the table first.');
  end if;

  if action = 'start' and room.started_at is null then
    if me <> 1 then return jsonb_build_object('error','Only the host can start.'); end if;
    update public.phone_down_rooms set started_at = stamp + interval '10 seconds'
      where id = rid returning * into room;
    update public.phone_down_players set last_seen = stamp where room_id = rid;
  elsif action = 'out' and stamp >= room.started_at then
    update public.phone_down_players set out_at = stamp, out_reason = reason
      where room_id = rid and token_hash = secret and out_at is null;
  elsif action in ('heartbeat','join') then
    update public.phone_down_players set last_seen = stamp
      where room_id = rid and token_hash = secret and out_at is null;
  end if;

  select jsonb_agg(item order by seat),
         coalesce(jsonb_agg(item order by out_at,seat) filter (where out_at is not null),'[]'),
         min(out_at)
    into players,outs,first_out
    from (select seat,out_at,jsonb_build_object('seat',seat,'nickname',nickname,
      'out_at',out_at,'out_reason',out_reason) item from public.phone_down_players where room_id = rid) roster;
  if room.ended_at is null and first_out is not null then
    update public.phone_down_rooms set ended_at = first_out where id = rid returning * into room;
  end if;
  return jsonb_build_object('id',rid,'seat',me,'players',players,'started_at',room.started_at,
    'ended_at',room.ended_at,'now',stamp,'loser',outs->0,'outs',outs);
end;
$$;
revoke execute on function public.phone_down_play from public, anon, authenticated;
grant execute on function public.phone_down_play to service_role;
commit;
