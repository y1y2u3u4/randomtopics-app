begin;
create table if not exists public.valentine_asks (
  id text primary key check (id ~ '^[a-f0-9]{32}$'),
  owner_token_hash text not null check (length(owner_token_hash) = 64),
  from_name text not null check (length(from_name) between 1 and 40),
  to_name text not null check (length(to_name) between 1 and 40),
  mode text not null check (mode in ('valentine','galentine','friend')),
  theme text not null check (theme in ('Classic Red','Soft Pink','Midnight','Retro Arcade','Garden','Galentine Sparkle')),
  message text not null check (length(message) <= 120 and message !~ E'[\n\r]'),
  letter text not null default '' check (length(letter) <= 600),
  extra_questions jsonb not null default '[]' check (jsonb_array_length(extra_questions) <= 3),
  paid boolean not null default false,
  paid_session_id text unique,
  opened_at timestamptz,
  open_count integer not null default 0,
  answer text,
  no_dodges integer not null default 0 check (no_dodges between 0 and 3),
  reply text check (length(reply) <= 200),
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '60 days',
  check (paid = (paid_session_id is not null)),
  check (paid or (theme in ('Classic Red','Soft Pink') and letter = '' and extra_questions = '[]'))
);
alter table public.valentine_asks drop constraint if exists valentine_asks_answer_check;
update public.valentine_asks set answer='no' where answered_at is not null and answer is null;
alter table public.valentine_asks add constraint valentine_asks_answer_check check (
  answer in ('yes','no','think','friends') and
  (answer is null) = (answered_at is null)
);
create index if not exists valentine_expiry on public.valentine_asks(expires_at);
alter table public.valentine_asks enable row level security;
revoke all on public.valentine_asks from anon, authenticated;
grant all on public.valentine_asks to service_role;

create or replace function public.valentine_action(p_action text, p_id text, p_data jsonb)
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare
  a valentine_asks;
  questions jsonb;
begin
  if p_action = 'create' then
    delete from valentine_asks where expires_at <= now();
    insert into valentine_asks(id,owner_token_hash,from_name,to_name,mode,theme,message)
    values(p_id,p_data->>'hash',p_data->>'from',p_data->>'to',p_data->>'mode',p_data->>'theme',p_data->>'message');
    return 'true';
  end if;

  select * into a from valentine_asks where id=p_id and expires_at > now() for update;
  if not found then return null; end if;
  if p_action = 'grant' then
    if a.paid then return 'false'; end if;
    update valentine_asks set paid=true, paid_session_id=p_data->>'session' where id=p_id;
    return 'true';
  end if;
  if p_action in ('owner','save') then
    if a.owner_token_hash is distinct from p_data->>'hash' then return null; end if;
    if p_action = 'save' then
      if not a.paid then return '"locked"'; end if;
      if a.answer is not null then return '"answered"'; end if;
      update valentine_asks set theme=p_data->>'theme', letter=p_data->>'letter',
        extra_questions=p_data->'questions' where id=p_id returning * into a;
    end if;
    return to_jsonb(a) - 'owner_token_hash' - 'paid_session_id';
  end if;
  if p_action = 'answer' then
    if a.answer is not null then return '"answered"'; end if;
    if a.opened_at is null or (p_data->>'answer'='yes' and
      (p_data->'questions' is distinct from a.extra_questions or
       jsonb_array_length(p_data->'choices') <> jsonb_array_length(a.extra_questions)))
    then return '"refresh"'; end if;
    select coalesce(jsonb_agg(jsonb_build_object('text',q,'choice',p_data->'choices'->(i::int-1)) order by i),'[]')
      into questions from jsonb_array_elements(a.extra_questions) with ordinality as t(q,i);
    update valentine_asks set answer=p_data->>'answer', answered_at=now(),
      reply=p_data->>'reply', no_dodges=(p_data->>'dodges')::int, extra_questions=questions
      where id=p_id returning * into a;
    return jsonb_build_object('date',a.answered_at);
  end if;
  if p_action = 'open' then
    update valentine_asks set opened_at=coalesce(opened_at,now()),open_count=open_count+1
      where id=p_id returning * into a;
    if a.answer is not null then return '"answered"'; end if;
    return jsonb_build_object('from',a.from_name,'to',a.to_name,'mode',a.mode,'theme',a.theme,
      'message',a.message,'letter',a.letter,'questions',a.extra_questions);
  end if;
  return null;
end $$;
revoke all on function public.valentine_action(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.valentine_action(text,text,jsonb) to service_role;
commit;
