-- Dedicated RandomTopics only. Additive.
-- Super Bowl squares pool boards. Free, no accounts, no raw IP: the server
-- stores keyed hashes of the private admin token and creator IP.
begin;

create table if not exists public.squares_boards (
  id text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  admin_hash text not null check (length(admin_hash) = 64),
  data jsonb not null,
  version int not null default 1 check (version >= 1),
  ip_hash text not null check (length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists squares_boards_ip_created on public.squares_boards(ip_hash, created_at);
create index if not exists squares_boards_updated_at on public.squares_boards(updated_at);

alter table public.squares_boards enable row level security;
revoke all on public.squares_boards from anon, authenticated;
grant all on public.squares_boards to service_role;

commit;
