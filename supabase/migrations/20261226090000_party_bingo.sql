begin;
create table public.bingo_games (
  id text primary key check (id ~ '^[0-9a-f]{32}$'),
  category text not null,
  expires_at timestamptz not null default now() + interval '30 days'
);
create index bingo_expiry on public.bingo_games(expires_at);

create table public.bingo_players (
  game_id text references public.bingo_games on delete cascade,
  token_hash text check (length(token_hash) = 64),
  seat int not null check (seat between 1 and 200),
  nickname varchar(24) not null,
  card text[] not null check (cardinality(card) = 25 and card[13] = 'FREE'),
  marks int[] not null default '{12}',
  won_at timestamptz,
  primary key (game_id, token_hash),
  unique (game_id, seat),
  unique (game_id, card)
);
alter table public.bingo_games enable row level security;
alter table public.bingo_players enable row level security;
revoke all on public.bingo_games, public.bingo_players from anon, authenticated;
grant all on public.bingo_games, public.bingo_players to service_role;

create function public.bingo_cleanup() returns trigger language plpgsql as $$
begin
  delete from public.bingo_games where expires_at <= now();
  return null;
end;
$$;
create trigger bingo_expire before insert on public.bingo_games
  for each statement execute function public.bingo_cleanup();

create function public.bingo_play(gid text, secret text, player_name text default null,
  candidate text[] default null, cell int default null, selected boolean default null)
returns jsonb language plpgsql as $$
declare
  player public.bingo_players;
  n int;
  completed boolean := false;
begin
  if candidate is not null then
    perform 1 from public.bingo_games where id = gid and expires_at > now() for update;
  else
    perform 1 from public.bingo_games where id = gid and expires_at > now();
  end if;
  if not found then return jsonb_build_object('error','Game missing or expired.'); end if;

  select * into player from public.bingo_players where game_id = gid and token_hash = secret for update;
  if not found then
    if candidate is null then return jsonb_build_object('error','Join the game first.'); end if;
    select count(*) + 1 into n from public.bingo_players where game_id = gid;
    if n > 200 then return jsonb_build_object('error','This game is full.'); end if;
    insert into public.bingo_players(game_id, token_hash, seat, nickname, card)
      values (gid, secret, n, coalesce(nullif(player_name,''),'Guest ' || n), candidate)
      returning * into player;
  end if;

  if cell between 0 and 24 and cell <> 12 and player.won_at is null then
    player.marks := array_remove(player.marks, cell);
    if selected then player.marks := array_append(player.marks, cell); end if;
    select exists (
      select from generate_series(0,4) i
      where array[5*i,5*i+1,5*i+2,5*i+3,5*i+4] <@ player.marks
         or array[i,i+5,i+10,i+15,i+20] <@ player.marks
    ) or array[0,6,12,18,24] <@ player.marks or array[4,8,12,16,20] <@ player.marks into completed;
    update public.bingo_players set marks = player.marks, won_at = case when completed then now() end
      where game_id = gid and token_hash = secret returning * into player;
  end if;

  return jsonb_build_object('card',player.card,'seat',player.seat,'marks',player.marks,
    'completed',completed,'won',player.won_at is not null,
    'winners',coalesce((select jsonb_agg(nickname order by won_at, seat)
      from public.bingo_players where game_id = gid and won_at is not null),'[]'));
end;
$$;
revoke execute on function public.bingo_play from public, anon, authenticated;
grant execute on function public.bingo_play to service_role;
commit;
