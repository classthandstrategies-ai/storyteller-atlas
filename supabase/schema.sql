-- ============================================================================
-- Storyteller Atlas — Complete Supabase Schema + Seed
-- Open-source, not-for-profit heritage preservation platform for India.
--
-- HOW TO RUN
--   1. Open your Supabase project → SQL Editor → New query
--   2. Paste this entire file and click "Run"
--   3. Re-running is safe: it drops/recreates the public objects below.
--
-- NOTE ON NAMING
--   This codebase was built across several sessions and a few tables are
--   referenced under two names (tours/walking_tours, comments/story_comments,
--   corrections/story_corrections). The base tables use the canonical names;
--   compatibility VIEWS expose the alternate names so every query in the app
--   resolves. Columns are a superset of what the runtime code queries.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- 1. Clean slate (public schema only — never touches auth.*)
-- ---------------------------------------------------------------------------
drop view  if exists public.tours        cascade;
drop view  if exists public.comments     cascade;
drop view  if exists public.corrections  cascade;

drop table if exists public.tour_progress         cascade;
drop table if exists public.tour_reviews          cascade;
drop table if exists public.tour_stops            cascade;
drop table if exists public.walking_tours         cascade;
drop table if exists public.story_enhancements    cascade;
drop table if exists public.story_corrections     cascade;
drop table if exists public.story_verifications   cascade;
drop table if exists public.story_comments        cascade;
drop table if exists public.story_reactions       cascade;
drop table if exists public.story_tags            cascade;
drop table if exists public.oral_histories        cascade;
drop table if exists public.elders                cascade;
drop table if exists public.town_timeline_events  cascade;
drop table if exists public.town_dynasties        cascade;
drop table if exists public.town_discussions      cascade;
drop table if exists public.town_follows          cascade;
drop table if exists public.festivals             cascade;
drop table if exists public.challenge_participants cascade;
drop table if exists public.challenges            cascade;
drop table if exists public.user_badges           cascade;
drop table if exists public.badges                cascade;
drop table if exists public.bookmarks             cascade;
drop table if exists public.notifications         cascade;
drop table if exists public.content_reports       cascade;
drop table if exists public.stories               cascade;
drop table if exists public.dynasties             cascade;
drop table if exists public.districts             cascade;
drop table if exists public.towns                 cascade;
drop table if exists public.states                cascade;
drop table if exists public.profiles              cascade;

-- ---------------------------------------------------------------------------
-- 2. Core reference tables
-- ---------------------------------------------------------------------------
create table public.states (
  id    uuid primary key default gen_random_uuid(),
  name  text not null,
  code  text not null unique
);

create table public.districts (
  id        uuid primary key default gen_random_uuid(),
  name      text not null,
  state_id  uuid not null references public.states(id) on delete cascade
);

create table public.dynasties (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  period_start  text,
  period_end    text,
  region        text,
  description   text,
  color_hex     text
);

-- ---------------------------------------------------------------------------
-- 3. Profiles  (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  username           text unique,
  display_name       text,
  full_name          text,                 -- used by join queries across the app
  bio                text,
  avatar_url         text,
  location           text,
  role               text not null default 'explorer'
                       check (role in ('explorer','storyteller','curator','guardian')),
  heritage_score     integer not null default 0,
  home_town_id       uuid,
  is_admin           boolean not null default false,
  notification_prefs jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- keep full_name and display_name in sync when only one is provided
create or replace function public.sync_profile_names()
returns trigger language plpgsql as $$
begin
  if new.full_name is null then new.full_name := new.display_name; end if;
  if new.display_name is null then new.display_name := new.full_name; end if;
  return new;
end $$;
create trigger trg_profiles_sync_names
  before insert or update on public.profiles
  for each row execute function public.sync_profile_names();

-- ---------------------------------------------------------------------------
-- 4. Towns
-- ---------------------------------------------------------------------------
create table public.towns (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  name_historical    text,
  slug               text not null unique,
  state_id           uuid references public.states(id) on delete set null,
  district_id        uuid references public.districts(id) on delete set null,
  state              text,                 -- denormalised name (queried directly)
  region             text,
  latitude           double precision,
  longitude          double precision,
  lat                double precision,     -- alias used by map / search code
  lng                double precision,
  header_image_url   text,
  summary            text,
  description        text,
  significance_tags  text[] not null default '{}',
  founding_era       text,
  is_verified        boolean not null default false,
  created_at         timestamptz not null default now()
);

-- mirror latitude/longitude <-> lat/lng so either column name works
create or replace function public.sync_town_coords()
returns trigger language plpgsql as $$
begin
  if new.lat is null then new.lat := new.latitude; end if;
  if new.latitude is null then new.latitude := new.lat; end if;
  if new.lng is null then new.lng := new.longitude; end if;
  if new.longitude is null then new.longitude := new.lng; end if;
  return new;
end $$;
create trigger trg_towns_sync_coords
  before insert or update on public.towns
  for each row execute function public.sync_town_coords();

alter table public.profiles
  add constraint profiles_home_town_fk
  foreign key (home_town_id) references public.towns(id) on delete set null;

-- ---------------------------------------------------------------------------
-- 5. Stories
-- ---------------------------------------------------------------------------
create table public.stories (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null unique,
  summary           text,
  content           text,
  story_type        text not null default 'documented'
                      check (story_type in ('documented','legend')),
  category          text not null,
  era               text not null,
  author_id         uuid not null references public.profiles(id) on delete cascade,
  town_id           uuid references public.towns(id) on delete set null,
  location_name     text,
  latitude          double precision,
  longitude         double precision,
  lat               double precision,
  lng               double precision,
  header_image_url  text,
  cover_image_url   text,
  sources           jsonb not null default '[]'::jsonb,
  status            text not null default 'pending'
                      check (status in ('pending','published','featured','rejected')),
  is_published      boolean not null default false,
  is_featured       boolean not null default false,
  view_count        integer not null default 0,
  published_at      timestamptz,
  deleted_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- keep status <-> is_published/is_featured and coords consistent
create or replace function public.sync_story_fields()
returns trigger language plpgsql as $$
begin
  if new.lat is null then new.lat := new.latitude; end if;
  if new.latitude is null then new.latitude := new.lat; end if;
  if new.lng is null then new.lng := new.longitude; end if;
  if new.longitude is null then new.longitude := new.lng; end if;
  new.is_published := (new.status in ('published','featured'));
  new.is_featured  := (new.status = 'featured');
  if new.status in ('published','featured') and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;
create trigger trg_stories_sync
  before insert or update on public.stories
  for each row execute function public.sync_story_fields();

create table public.story_tags (
  id        uuid primary key default gen_random_uuid(),
  story_id  uuid not null references public.stories(id) on delete cascade,
  tag       text not null
);

create table public.story_reactions (
  id            uuid primary key default gen_random_uuid(),
  story_id      uuid not null references public.stories(id) on delete cascade,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null,
  created_at    timestamptz not null default now(),
  unique (story_id, user_id, reaction_type)
);

create table public.story_comments (
  id          uuid primary key default gen_random_uuid(),
  story_id    uuid not null references public.stories(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade,
  content     text not null,
  parent_id   uuid references public.story_comments(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table public.story_verifications (
  id          uuid primary key default gen_random_uuid(),
  story_id    uuid not null references public.stories(id) on delete cascade,
  voter_id    uuid not null references public.profiles(id) on delete cascade,
  vote        text not null check (vote in ('confirm','dispute')),
  reason      text,
  created_at  timestamptz not null default now(),
  unique (story_id, voter_id)
);

create table public.story_corrections (
  id               uuid primary key default gen_random_uuid(),
  story_id         uuid not null references public.stories(id) on delete cascade,
  submitted_by     uuid not null references public.profiles(id) on delete cascade,
  correction_text  text not null,
  correction_type  text,
  description       text,
  field_name       text,
  status           text not null default 'pending'
                     check (status in ('pending','approved','rejected')),
  reviewed_by      uuid references public.profiles(id) on delete set null,
  created_at       timestamptz not null default now()
);

create table public.story_enhancements (
  id            uuid primary key default gen_random_uuid(),
  story_id      uuid not null references public.stories(id) on delete cascade,
  submitted_by  uuid not null references public.profiles(id) on delete cascade,
  content       text not null,
  status        text not null default 'pending'
                  check (status in ('pending','approved','rejected')),
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. Elders & oral histories
-- ---------------------------------------------------------------------------
create table public.elders (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  age                  integer,
  town_id              uuid references public.towns(id) on delete set null,
  bio                  text,
  photo_url            text,
  is_last_witness      boolean not null default false,
  specialization_tags  text[] not null default '{}',
  added_by             uuid references public.profiles(id) on delete set null,
  created_at           timestamptz not null default now()
);

create table public.oral_histories (
  id                uuid primary key default gen_random_uuid(),
  elder_id          uuid not null references public.elders(id) on delete cascade,
  interviewer_id    uuid references public.profiles(id) on delete set null,
  title             text not null,
  description       text,
  transcript        text,
  audio_url         text,
  duration_seconds  integer,
  date_recorded     date,
  recorded_at       timestamptz,
  story_id          uuid references public.stories(id) on delete set null,
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. Walking tours
-- ---------------------------------------------------------------------------
create table public.walking_tours (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null unique,
  description       text,
  town_id           uuid references public.towns(id) on delete set null,
  author_id         uuid not null references public.profiles(id) on delete cascade,
  difficulty        text not null default 'easy'
                      check (difficulty in ('easy','moderate','challenging')),
  distance_km       double precision,
  duration_minutes  integer,
  heritage_score    integer not null default 0,
  is_published      boolean not null default true,
  is_featured       boolean not null default false,
  cover_image_url   text,
  created_at        timestamptz not null default now()
);

create table public.tour_stops (
  id              uuid primary key default gen_random_uuid(),
  tour_id         uuid not null references public.walking_tours(id) on delete cascade,
  story_id        uuid references public.stories(id) on delete set null,
  title           text not null,
  description     text,
  latitude        double precision not null,
  longitude       double precision not null,
  sequence_order  integer not null,
  image_url       text
);

create table public.tour_reviews (
  id          uuid primary key default gen_random_uuid(),
  tour_id     uuid not null references public.walking_tours(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete cascade,
  rating      integer not null check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz not null default now()
);

create table public.tour_progress (
  id               uuid primary key default gen_random_uuid(),
  tour_id          uuid not null references public.walking_tours(id) on delete cascade,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  completed_stops  integer[] not null default '{}',
  is_completed     boolean not null default false,
  completed_at     timestamptz,
  unique (tour_id, user_id)
);

-- ---------------------------------------------------------------------------
-- 8. Towns: timeline, dynasties link, discussions, follows, festivals
-- ---------------------------------------------------------------------------
create table public.town_timeline_events (
  id           uuid primary key default gen_random_uuid(),
  town_id      uuid not null references public.towns(id) on delete cascade,
  title        text not null,
  description  text,
  event_date   date,
  era          text,
  created_at   timestamptz not null default now()
);

create table public.town_dynasties (
  id          uuid primary key default gen_random_uuid(),
  town_id     uuid not null references public.towns(id) on delete cascade,
  dynasty_id  uuid not null references public.dynasties(id) on delete cascade,
  unique (town_id, dynasty_id)
);

create table public.town_discussions (
  id          uuid primary key default gen_random_uuid(),
  town_id     uuid not null references public.towns(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  content     text not null,
  created_at  timestamptz not null default now()
);

create table public.town_follows (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  town_id     uuid not null references public.towns(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, town_id)
);

create table public.festivals (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  town_id      uuid references public.towns(id) on delete set null,
  month        integer not null check (month between 1 and 12),
  description  text,
  category     text
);

-- ---------------------------------------------------------------------------
-- 9. Gamification: badges, challenges
-- ---------------------------------------------------------------------------
create table public.badges (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  icon         text,
  rarity       text not null default 'common'
                 check (rarity in ('common','rare','epic','legendary')),
  criteria     text
);

create table public.user_badges (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  badge_id   uuid not null references public.badges(id) on delete cascade,
  earned_at  timestamptz not null default now(),
  unique (user_id, badge_id)
);

create table public.challenges (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  description     text not null,
  challenge_type  text not null,
  target_count    integer not null,
  start_date      date not null,
  end_date        date not null,
  is_active       boolean not null default true,
  badge_reward    uuid references public.badges(id) on delete set null,
  created_at      timestamptz not null default now()
);

create table public.challenge_participants (
  id              uuid primary key default gen_random_uuid(),
  challenge_id    uuid not null references public.challenges(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  progress        integer not null default 0,
  progress_count  integer not null default 0,
  completed       boolean not null default false,
  is_completed    boolean not null default false,
  joined_at       timestamptz default now(),
  completed_at    timestamptz,
  unique (challenge_id, user_id)
);

-- ---------------------------------------------------------------------------
-- 10. Bookmarks, notifications, content reports
-- ---------------------------------------------------------------------------
create table public.bookmarks (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles(id) on delete cascade,
  bookmarkable_id    uuid not null,
  bookmarkable_type  text not null,
  created_at         timestamptz not null default now()
);

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        text not null,
  title       text not null,
  body        text not null,
  link_url    text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table public.content_reports (
  id            uuid primary key default gen_random_uuid(),
  content_type  text not null,
  content_id    uuid not null,
  reporter_id   uuid not null references public.profiles(id) on delete cascade,
  reason        text not null,
  details       text,
  status        text not null default 'pending'
                  check (status in ('pending','reviewed','dismissed')),
  reviewed_by   uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 11. Compatibility views (alternate table names used by some pages)
-- ---------------------------------------------------------------------------
create view public.tours as select * from public.walking_tours;
create view public.comments as select * from public.story_comments;
create view public.corrections as
  select id,
         story_id,
         submitted_by,
         coalesce(correction_type, field_name)      as correction_type,
         coalesce(description, correction_text)      as description,
         status,
         reviewed_by,
         created_at
  from public.story_corrections;

-- ---------------------------------------------------------------------------
-- 12. Indexes
-- ---------------------------------------------------------------------------
create index idx_stories_status      on public.stories(status);
create index idx_stories_author      on public.stories(author_id);
create index idx_stories_town        on public.stories(town_id);
create index idx_stories_category    on public.stories(category);
create index idx_stories_era         on public.stories(era);
create index idx_stories_published   on public.stories(published_at desc);
create index idx_story_tags_tag      on public.story_tags(tag);
create index idx_reactions_story     on public.story_reactions(story_id);
create index idx_verifications_story on public.story_verifications(story_id);
create index idx_timeline_town       on public.town_timeline_events(town_id);
create index idx_tour_stops_tour     on public.tour_stops(tour_id);
create index idx_notifications_user  on public.notifications(user_id, is_read);

-- ---------------------------------------------------------------------------
-- 13. Auto-create a profile when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)),
    coalesce(new.raw_user_meta_data->>'full_name',  split_part(new.email,'@',1)),
    split_part(new.email,'@',1)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 14. updated_at touch trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

create trigger trg_stories_touch  before update on public.stories
  for each row execute function public.touch_updated_at();
create trigger trg_profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ============================================================================
-- 15. Row Level Security
--   Public read for published heritage content; writes restricted to owners;
--   admins (profiles.is_admin) may do everything.
-- ============================================================================
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- enable RLS on every table
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','states','districts','dynasties','towns','stories','story_tags',
    'story_reactions','story_comments','story_verifications','story_corrections',
    'story_enhancements','elders','oral_histories','walking_tours','tour_stops',
    'tour_reviews','tour_progress','town_timeline_events','town_dynasties',
    'town_discussions','town_follows','festivals','badges','user_badges',
    'challenges','challenge_participants','bookmarks','notifications','content_reports'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end $$;

-- Public read-only reference / content
create policy "public read states"        on public.states        for select using (true);
create policy "public read districts"      on public.districts     for select using (true);
create policy "public read dynasties"      on public.dynasties     for select using (true);
create policy "public read towns"          on public.towns         for select using (true);
create policy "public read story_tags"     on public.story_tags    for select using (true);
create policy "public read reactions"      on public.story_reactions for select using (true);
create policy "public read verifications"  on public.story_verifications for select using (true);
create policy "public read elders"         on public.elders        for select using (true);
create policy "public read oral_histories" on public.oral_histories for select using (true);
create policy "public read tours"          on public.walking_tours for select using (true);
create policy "public read tour_stops"     on public.tour_stops    for select using (true);
create policy "public read tour_reviews"   on public.tour_reviews  for select using (true);
create policy "public read timeline"       on public.town_timeline_events for select using (true);
create policy "public read town_dynasties" on public.town_dynasties for select using (true);
create policy "public read discussions"    on public.town_discussions for select using (true);
create policy "public read festivals"      on public.festivals     for select using (true);
create policy "public read badges"         on public.badges        for select using (true);
create policy "public read user_badges"    on public.user_badges   for select using (true);
create policy "public read challenges"     on public.challenges    for select using (true);
create policy "public read comments"       on public.story_comments for select using (true);
create policy "public read enhancements"   on public.story_enhancements for select using (true);

-- Profiles: anyone can read, owner can update, owner/admin manage
create policy "profiles read"   on public.profiles for select using (true);
create policy "profiles update" on public.profiles for update using (auth.uid() = id or public.is_admin());

-- Stories: published visible to all; authors see their own; admins all
create policy "stories read published" on public.stories for select
  using (status in ('published','featured') or author_id = auth.uid() or public.is_admin());
create policy "stories insert own"     on public.stories for insert with check (author_id = auth.uid());
create policy "stories update own"     on public.stories for update
  using (author_id = auth.uid() or public.is_admin());
create policy "stories delete own"     on public.stories for delete
  using (author_id = auth.uid() or public.is_admin());

-- Generic "authenticated users manage their own rows" for interaction tables
create policy "tags insert"      on public.story_tags for insert with check (auth.uid() is not null);
create policy "reactions write"  on public.story_reactions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "verifications write" on public.story_verifications for all
  using (voter_id = auth.uid()) with check (voter_id = auth.uid());
create policy "comments write"   on public.story_comments for all
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "corrections insert" on public.story_corrections for insert with check (submitted_by = auth.uid());
create policy "corrections read"   on public.story_corrections for select using (submitted_by = auth.uid() or public.is_admin());
create policy "corrections admin"  on public.story_corrections for update using (public.is_admin());
create policy "enhancements insert" on public.story_enhancements for insert with check (submitted_by = auth.uid());
create policy "elders write"     on public.elders for insert with check (auth.uid() is not null);
create policy "oral write"       on public.oral_histories for insert with check (auth.uid() is not null);
create policy "tours write"      on public.walking_tours for all
  using (author_id = auth.uid() or public.is_admin()) with check (author_id = auth.uid() or public.is_admin());
create policy "tour_stops write" on public.tour_stops for all
  using (auth.uid() is not null) with check (auth.uid() is not null);
create policy "tour_reviews write" on public.tour_reviews for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tour_progress write" on public.tour_progress for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "discussions write" on public.town_discussions for all
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "follows write"    on public.town_follows for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "bookmarks write"  on public.bookmarks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "challenge_participants write" on public.challenge_participants for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "user_badges write" on public.user_badges for insert with check (user_id = auth.uid());

-- Notifications: only the owner
create policy "notifications read"   on public.notifications for select using (user_id = auth.uid());
create policy "notifications update" on public.notifications for update using (user_id = auth.uid());

-- Content reports: reporter can create/see own, admins see all
create policy "reports insert" on public.content_reports for insert with check (reporter_id = auth.uid());
create policy "reports read"   on public.content_reports for select using (reporter_id = auth.uid() or public.is_admin());
create policy "reports admin"  on public.content_reports for update using (public.is_admin());

-- Reference tables: admin-only writes
create policy "towns admin write"    on public.towns    for all using (public.is_admin()) with check (public.is_admin());
create policy "timeline admin write" on public.town_timeline_events for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- 16. SEED DATA
--   Creates one system curator account + reference data so the app isn't empty.
--   The system account lets seeded stories/tours have a valid author.
-- ============================================================================
do $$
declare
  sys_id uuid := '00000000-0000-0000-0000-000000000001';
  -- states
  s_rj uuid; s_tn uuid; s_up uuid; s_mh uuid; s_ka uuid; s_wb uuid; s_mp uuid;
  -- towns
  t_hampi uuid; t_khaj uuid; t_madurai uuid; t_varanasi uuid; t_jaipur uuid;
  t_thanjavur uuid; t_orchha uuid;
  -- dynasties
  d_chola uuid; d_vijaya uuid; d_chandela uuid; d_mughal uuid; d_kachwaha uuid;
  st1 uuid; st2 uuid; st3 uuid; st4 uuid; el1 uuid;
begin
  -- ---- system auth user + admin profile (idempotent) ----
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, created_at, updated_at,
                          raw_app_meta_data, raw_user_meta_data)
  values (sys_id, '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated',
          'curator@storytelleratlas.org', crypt('ChangeMe!2026', gen_salt('bf')),
          now(), now(), now(),
          '{"provider":"email","providers":["email"]}',
          '{"display_name":"Heritage Curator"}')
  on conflict (id) do nothing;

  insert into public.profiles (id, username, display_name, full_name, bio, role, heritage_score, is_admin)
  values (sys_id, 'curator', 'Heritage Curator', 'Heritage Curator',
          'Caretaker of the Storyteller Atlas seed collection.', 'guardian', 2450, true)
  on conflict (id) do update set is_admin = true, role = 'guardian';

  -- ---- states ----
  insert into public.states (name, code) values
    ('Rajasthan','RJ') returning id into s_rj;
  insert into public.states (name, code) values ('Tamil Nadu','TN') returning id into s_tn;
  insert into public.states (name, code) values ('Uttar Pradesh','UP') returning id into s_up;
  insert into public.states (name, code) values ('Maharashtra','MH') returning id into s_mh;
  insert into public.states (name, code) values ('Karnataka','KA') returning id into s_ka;
  insert into public.states (name, code) values ('West Bengal','WB') returning id into s_wb;
  insert into public.states (name, code) values ('Madhya Pradesh','MP') returning id into s_mp;

  -- ---- dynasties ----
  insert into public.dynasties (name, period_start, period_end, region, description, color_hex) values
    ('Chola','848 CE','1279 CE','Tamil Nadu','Maritime South Indian empire renowned for bronze art and temple architecture.','#B8860B') returning id into d_chola;
  insert into public.dynasties (name, period_start, period_end, region, description, color_hex) values
    ('Vijayanagara','1336 CE','1646 CE','Deccan','Powerful empire whose capital Hampi was among the richest cities of its age.','#0B4F4F') returning id into d_vijaya;
  insert into public.dynasties (name, period_start, period_end, region, description, color_hex) values
    ('Chandela','831 CE','1315 CE','Bundelkhand','Rajput dynasty that built the Khajuraho temple complex.','#880E4F') returning id into d_chandela;
  insert into public.dynasties (name, period_start, period_end, region, description, color_hex) values
    ('Mughal','1526 CE','1857 CE','North India','Empire that shaped Indo-Islamic art, architecture and cuisine.','#52432F') returning id into d_mughal;
  insert into public.dynasties (name, period_start, period_end, region, description, color_hex) values
    ('Kachwaha','1128 CE','1949 CE','Rajasthan','Rajput rulers of Amber and later Jaipur.','#E8650A') returning id into d_kachwaha;

  -- ---- towns ----
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Hampi','Vijayanagara','hampi', s_ka,'Karnataka','Deccan',15.3350,76.4600,
          'UNESCO World Heritage ruins of the Vijayanagara empire on the Tungabhadra river.','medieval',true,
          array['unesco','temple','ruins','vijayanagara']) returning id into t_hampi;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Khajuraho','Kharjuravāhaka','khajuraho', s_mp,'Madhya Pradesh','Bundelkhand',24.8520,79.9320,
          'Famed for its Nagara-style temples and intricate sculpture, built by the Chandelas.','classical',true,
          array['unesco','temple','sculpture','chandela']) returning id into t_khaj;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Madurai','Madhura','madurai', s_tn,'Tamil Nadu','South India',9.9252,78.1198,
          'One of the oldest continuously inhabited cities, home to the Meenakshi Amman temple.','ancient',true,
          array['temple','pilgrimage','pandya']) returning id into t_madurai;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Varanasi','Kashi','varanasi', s_up,'Uttar Pradesh','Gangetic Plains',25.3176,82.9739,
          'The spiritual capital of India on the banks of the Ganga, sacred for millennia.','ancient',true,
          array['pilgrimage','ghats','ganga']) returning id into t_varanasi;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Jaipur','Jainagara','jaipur', s_rj,'Rajasthan','Rajasthan',26.9124,75.7873,
          'The Pink City, a planned 18th-century capital of the Kachwaha Rajputs.','colonial',true,
          array['fort','planned-city','kachwaha']) returning id into t_jaipur;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Thanjavur','Tanjore','thanjavur', s_tn,'Tamil Nadu','South India',10.7870,79.1378,
          'Chola capital and home to the Brihadisvara temple, a feat of medieval engineering.','medieval',true,
          array['unesco','temple','chola']) returning id into t_thanjavur;
  insert into public.towns (name, name_historical, slug, state_id, state, region, latitude, longitude, summary, founding_era, is_verified, significance_tags)
  values ('Orchha','Urccha','orchha', s_mp,'Madhya Pradesh','Bundelkhand',25.3518,78.6420,
          'A medieval Bundela capital of riverside cenotaphs, palaces and temples.','medieval',true,
          array['fort','palace','bundela']) returning id into t_orchha;

  -- link towns to dynasties
  insert into public.town_dynasties (town_id, dynasty_id) values
    (t_hampi, d_vijaya), (t_khaj, d_chandela), (t_thanjavur, d_chola),
    (t_jaipur, d_kachwaha), (t_varanasi, d_mughal);

  -- ---- stories ----
  insert into public.stories (title, slug, summary, content, story_type, category, era, author_id, town_id, latitude, longitude, status, view_count)
  values ('The Stone Chariot of Vitthala',
          'stone-chariot-of-vitthala',
          'How a monolithic shrine became the enduring symbol of Vijayanagara.',
          E'In the Vitthala temple complex at Hampi stands a stone chariot carved from granite, its wheels once able to turn. Commissioned in the 16th century under Krishnadevaraya, it embodies the wealth and artistry of an empire that traders from Persia to Portugal described as without equal.\n\nThough the wheels are now fixed to prevent damage, oral tradition in the surrounding villages still recalls processions in which the chariot was the focal point of celebration.',
          'documented','temple_monument','medieval', sys_id, t_hampi, 15.3424, 76.4750, 'featured', 1280)
  returning id into st1;
  insert into public.stories (title, slug, summary, content, story_type, category, era, author_id, town_id, latitude, longitude, status, view_count)
  values ('The Curse and Blessing of the Khajuraho Sculptors',
          'khajuraho-sculptors-legend',
          'A living legend about the artisans who carved a thousand figures in stone.',
          E'Local storytellers say the Chandela sculptors were sworn to silence while they worked, lest a careless word break the spell of perfection. The temples, raised in barely a century, were later swallowed by forest — and forgotten until a British engineer stumbled upon them in 1838.\n\nWhether curse or devotion, the result is one of the densest concentrations of medieval sculpture anywhere in the world.',
          'legend','mythology_legend','classical', sys_id, t_khaj, 24.8520, 79.9320, 'published', 642)
  returning id into st2;
  insert into public.stories (title, slug, summary, content, story_type, category, era, author_id, town_id, latitude, longitude, status, view_count)
  values ('Brihadisvara: The Temple That Casts No Shadow',
          'brihadisvara-no-shadow',
          'The engineering myth of the great Chola temple at Thanjavur.',
          E'Completed around 1010 CE under Raja Raja Chola I, the Brihadisvara temple''s vimana rises over 60 metres. A persistent local belief holds that the shadow of the central tower never falls on the ground at noon — a poetic tribute to the precision of its builders.',
          'documented','temple_monument','medieval', sys_id, t_thanjavur, 10.7828, 79.1318, 'published', 905)
  returning id into st3;
  insert into public.stories (title, slug, summary, content, story_type, category, era, author_id, town_id, latitude, longitude, status, view_count)
  values ('The Astronomer-King and the Pink City',
          'jaipur-astronomer-king',
          'How Sawai Jai Singh II planned a city by the stars.',
          E'When Sawai Jai Singh II founded Jaipur in 1727, he laid it out on a grid informed by the Shilpa Shastra and his own passion for astronomy. The nearby Jantar Mantar still holds the world''s largest stone sundial. The city was painted pink in 1876 to welcome the Prince of Wales — a colour it has worn ever since.',
          'documented','cultural_festival','colonial', sys_id, t_jaipur, 26.9124, 75.7873, 'published', 1102)
  returning id into st4;

  insert into public.story_tags (story_id, tag) values
    (st1,'vijayanagara'),(st1,'architecture'),(st2,'folklore'),(st2,'sculpture'),
    (st3,'chola'),(st3,'engineering'),(st4,'astronomy'),(st4,'urban-planning');

  -- ---- timeline events ----
  insert into public.town_timeline_events (town_id, title, description, event_date, era) values
    (t_hampi,'Founding of Vijayanagara','The capital is established on the south bank of the Tungabhadra.','1336-01-01','medieval'),
    (t_hampi,'Battle of Talikota','The empire''s defeat leads to the abandonment of the city.','1565-01-23','medieval'),
    (t_thanjavur,'Consecration of Brihadisvara','Raja Raja Chola I consecrates the great temple.','1010-01-01','medieval'),
    (t_jaipur,'Foundation of Jaipur','Sawai Jai Singh II founds his new planned capital.','1727-11-18','colonial'),
    (t_khaj,'Rediscovery of Khajuraho','T.S. Burt documents the forgotten temple complex.','1838-02-01','colonial');

  -- ---- festivals ----
  insert into public.festivals (name, town_id, month, description, category) values
    ('Hampi Utsav', t_hampi, 11, 'A celebration of Vijayanagara heritage with music and dance.', 'cultural_festival'),
    ('Meenakshi Thirukalyanam', t_madurai, 4, 'The celestial wedding of Meenakshi and Sundareswarar.', 'cultural_festival'),
    ('Dev Deepawali', t_varanasi, 11, 'The ghats of the Ganga are lit with a million lamps.', 'cultural_festival');

  -- ---- elder + oral history ----
  insert into public.elders (name, age, town_id, bio, is_last_witness, specialization_tags, added_by)
  values ('Lakshmi Amma', 84, t_madurai, 'Temple musician who has sung at Meenakshi Amman for six decades.',
          true, array['temple-music','oral-tradition'], sys_id) returning id into el1;
  insert into public.oral_histories (elder_id, interviewer_id, title, description, transcript, date_recorded)
  values (el1, sys_id, 'Songs of the Meenakshi Temple',
          'Lakshmi Amma recalls the festival cycles she has witnessed.',
          'I have sung here since I was a girl. The temple breathes with the seasons...',
          '2025-02-14');

  -- ---- a walking tour ----
  declare tour1 uuid;
  begin
    insert into public.walking_tours (title, slug, description, town_id, author_id, difficulty, distance_km, duration_minutes, heritage_score, is_featured)
    values ('Sacred Hampi: Temples & Bazaars','sacred-hampi-walk',
            'A half-day walk through the royal and sacred centres of Hampi.',
            t_hampi, sys_id, 'moderate', 4.5, 180, 320, true) returning id into tour1;
    insert into public.tour_stops (tour_id, story_id, title, description, latitude, longitude, sequence_order) values
      (tour1, st1, 'Vitthala Temple & Stone Chariot','Begin at the iconic stone chariot.', 15.3424, 76.4750, 1),
      (tour1, null, 'Hampi Bazaar','Walk the colonnaded market street.', 15.3350, 76.4610, 2),
      (tour1, null, 'Virupaksha Temple','End at the living temple to Shiva.', 15.3352, 76.4600, 3);
  end;

  -- ---- badges & a challenge ----
  insert into public.badges (name, description, icon, rarity, criteria) values
    ('First Story','Published your first heritage story.','📜','common','Publish 1 story'),
    ('Temple Chronicler','Documented 10 temple monuments.','🏛️','rare','10 temple stories'),
    ('Last Witness','Recorded an oral history with an elder.','🎙️','epic','1 oral history'),
    ('Guardian of Memory','Earned 2000 heritage points.','🪔','legendary','2000 points');

  insert into public.challenges (title, description, challenge_type, target_count, start_date, end_date, is_active) values
    ('Monsoon Heritage Drive','Document 5 monuments before the rains.','contribution',5,'2026-06-01','2026-08-31',true),
    ('Voices of the Elders','Record 3 oral histories this season.','oral_history',3,'2026-06-01','2026-09-30',true);
end $$;

-- ============================================================================
-- Done. Sign in as curator@storytelleratlas.org (password: ChangeMe!2026)
-- to access the admin panel, or change is_admin on your own profile.
-- ============================================================================
