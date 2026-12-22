-- Tidepool: the tables behind Beth's pool. See docs/data-system.md.
-- Run this once in the Supabase SQL editor. It is safe to run again: nothing is dropped.
--
-- Every table carries the same six columns (id, user_id, created_at, updated_at, device, deleted)
-- plus written_at, the device's own clock at the moment of the write. updated_at is always set
-- by the server, so "give me rows newer than my last pull" never depends on a device's clock;
-- written_at is what "the later write wins" compares.
--
-- Row-level security is on everywhere: a signed-in person sees and writes only rows whose
-- user_id is their own. There is no delete policy, so the app cannot hard-delete; it sets
-- deleted = true. "Delete everything" is the one server function at the bottom.
--
-- Rows with a natural key (a year, a week, a day, a prompt, an answer) are unique per user on
-- that key. Devices derive the id from the key, so two devices that make the same week offline
-- make the same row.

-- updated_at is the server's clock, on every insert and update.
create or replace function public.tp_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    new.user_id := old.user_id;
  end if;
  return new;
end $$;

-- The year layer.
create table if not exists public.years (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  year int not null,
  word text,
  pillars jsonb not null default '{}'::jsonb,
  seasons jsonb not null default '[]'::jsonb,
  extra jsonb not null default '{}'::jsonb,
  unique (user_id, year)
);

-- One row per Monday.
create table if not exists public.weeks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  week date not null check (extract(isodow from week) = 1),
  tide int check (tide between 0 and 2),
  anchor jsonb,
  focus text[] not null default '{}' check (focus <@ array['lead','body','voice','wealth','play','home']),
  leave_out text,
  plan jsonb not null default '{}'::jsonb,
  source text not null default 'app' check (source in ('app', 'reset')),
  extra jsonb not null default '{}'::jsonb,
  unique (user_id, week)
);

create table if not exists public.days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  day date not null,
  tide int check (tide between 0 and 2),
  small boolean not null default false,
  extra jsonb not null default '{}'::jsonb,
  unique (user_id, day)
);

-- Everything that happened. Append-only: the app adds rows and, to remove one, sets deleted.
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  day date not null,
  pillar text not null check (pillar in ('lead','body','voice','wealth','play','home')),
  kind text not null,   -- act, tend, saved, marker, carry, return; older kinds from version 1 are kept as they are
  activity text,
  text text,
  extra text
);

-- The prompt set. A reworded prompt is a new row with a later active_from.
create table if not exists public.prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  key text not null,
  ritual text not null check (ritual in ('tide','sunday','wednesday','fullmoon','tideturn','return','weekly')),
  pillar text check (pillar in ('lead','body','voice','wealth','play','home')),
  text text not null,
  helper text,
  chips jsonb,
  "order" int not null default 0,
  active_from date not null default '2027-01-01',
  unique (user_id, key, active_from)
);

-- Beth's words: one row per prompt per ritual run (and per pillar, where the prompt is asked of each).
create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  written_at timestamptz not null default now(),
  device text,
  deleted boolean not null default false,
  prompt_key text not null,
  run text not null,
  pillar text check (pillar in ('lead','body','voice','wealth','play','home')),
  chip text,
  text text not null default '',
  via text check (via in ('typed','speech','keyboard','mixed')),
  status text not null default 'draft' check (status in ('draft','final')),
  edited_at timestamptz,
  history jsonb not null default '[]'::jsonb
);
-- `extra` on years, weeks and days holds what the app keeps that has no column yet (see src/rows.js).
-- These lines bring a database made from an earlier copy of this file up to date.
alter table public.years add column if not exists extra jsonb not null default '{}'::jsonb;
alter table public.weeks add column if not exists extra jsonb not null default '{}'::jsonb;
alter table public.days  add column if not exists extra jsonb not null default '{}'::jsonb;
alter table public.entries drop constraint if exists entries_kind_check;

create unique index if not exists answers_one_per_prompt
  on public.answers (user_id, run, prompt_key, coalesce(pillar, ''));

-- The same rules for every table: the trigger, an index for pulls, security, realtime.
do $$
declare t text;
begin
  foreach t in array array['years','weeks','days','entries','prompts','answers'] loop
    execute format('drop trigger if exists tp_touch on public.%I', t);
    execute format('create trigger tp_touch before insert or update on public.%I for each row execute function public.tp_touch()', t);
    execute format('create index if not exists %I on public.%I (user_id, updated_at)', t || '_pull', t);

    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists tp_select on public.%I', t);
    execute format('drop policy if exists tp_insert on public.%I', t);
    execute format('drop policy if exists tp_update on public.%I', t);
    execute format('create policy tp_select on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format('create policy tp_insert on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format('create policy tp_update on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);

    -- Signed-out visitors get nothing. Signed-in: read, add, change. Never delete.
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);

    -- Live changes between two open devices.
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; when undefined_object then null;
    end;
  end loop;
end $$;

create index if not exists entries_by_day on public.entries (user_id, day);

-- Delete everything: removes every row the signed-in person owns, for good.
-- The prompt set stays, so the rituals still have their questions afterwards.
create or replace function public.delete_everything() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Sign in first.';
  end if;
  delete from public.answers where user_id = me;
  delete from public.entries where user_id = me;
  delete from public.days    where user_id = me;
  delete from public.weeks   where user_id = me;
  delete from public.years   where user_id = me;
end $$;
revoke all on function public.delete_everything() from public, anon;
grant execute on function public.delete_everything() to authenticated;
