-- mcu watch tracker
--
-- Two tables:
--   titles         public catalogue of MCU movies/series. Everyone can read it,
--                  nobody can write it through the Data API (only migrations).
--   watch_entries  what each signed-in user has watched. Private: row level
--                  security lets a user see and change only their own rows.

-- ---------------------------------------------------------------------------
-- titles
-- ---------------------------------------------------------------------------
create table public.titles (
  id               bigint generated always as identity primary key,
  slug             text     not null unique,
  name             text     not null,
  kind             text     not null check (kind in ('movie', 'series', 'special')),
  mcu_phase        smallint not null check (mcu_phase between 1 and 6),
  release_date     date     not null,
  timeline_order   integer  not null unique,
  runtime_minutes  integer  check (runtime_minutes > 0),
  tmdb_poster_path text
);
create index titles_release_date_idx on public.titles (release_date);
alter table public.titles enable row level security;

-- Signed-out visitors can browse the list too.
create policy "titles_select_all" on public.titles for select
  to anon, authenticated using (true);

grant select on public.titles to anon, authenticated;

-- ---------------------------------------------------------------------------
-- watch_entries
-- ---------------------------------------------------------------------------
create table public.watch_entries (
  owner_id   text        not null default auth.uid(),
  title_id   bigint      not null references public.titles (id) on delete cascade,
  watched_on date        not null default current_date,
  rating     smallint    check (rating between 1 and 10),
  note       text        check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  -- one entry per user per title; also serves as the owner_id index
  primary key (owner_id, title_id)
);
create index watch_entries_title_idx on public.watch_entries (title_id);
alter table public.watch_entries enable row level security;

create policy "watch_entries_select_own" on public.watch_entries for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "watch_entries_insert_own" on public.watch_entries for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "watch_entries_update_own" on public.watch_entries for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "watch_entries_delete_own" on public.watch_entries for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.watch_entries to authenticated;
