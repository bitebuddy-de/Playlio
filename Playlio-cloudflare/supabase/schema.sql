create table if not exists public.game_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.game_saves enable row level security;

drop policy if exists "Players can read their own saves" on public.game_saves;
drop policy if exists "Players can create their own saves" on public.game_saves;
drop policy if exists "Players can update their own saves" on public.game_saves;

create policy "Players can read their own saves"
  on public.game_saves for select
  using (auth.uid() = user_id);

create policy "Players can create their own saves"
  on public.game_saves for insert
  with check (auth.uid() = user_id);

create policy "Players can update their own saves"
  on public.game_saves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
