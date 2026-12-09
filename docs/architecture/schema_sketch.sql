-- Trading Arena · schema sketch v1 (9 Dec 2026)
-- DESIGN ARTEFACT, not a migration. Checked to parse and apply on PostgreSQL 16
-- against a stub auth.users table. Becomes supabase/migrations in phase 5.
-- Conventions: one schema per API module; nothing in `public`; uuid PKs; timestamptz;
-- money-like values as integers in ticks; scores numeric(12,4); append-only ledgers.

create extension if not exists pgcrypto;

-- ───────────────────────── identity ─────────────────────────
create schema identity;

create table identity.colleges (
  id            smallserial primary key,
  name          text not null unique,
  email_domain  text unique,                          -- optional verification by college email
  created_at    timestamptz not null default now()
);

create table identity.profiles (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  handle        text not null unique check (handle ~ '^[a-z0-9_]{3,20}$'),
  display_name  text check (char_length(display_name) <= 40),
  college_id    smallint references identity.colleges(id),
  college_verified boolean not null default false,
  status        text not null default 'active'
                check (status in ('onboarding','consent_pending','active','suspended','deleting')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ───────────────────────── privacy (DPDP) ─────────────────────────
create schema privacy;

create table privacy.age_records (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  birth_year_month date not null check (extract(day from birth_year_month) = 1),  -- day fixed to 1: minimum needed
  is_minor         boolean not null,                -- recomputed daily by job; flips at 18
  declared_at      timestamptz not null default now()
);

create table privacy.parental_consents (
  id               uuid primary key default gen_random_uuid(),
  child_user_id    uuid not null references auth.users(id) on delete cascade,
  guardian_email   text not null,
  method           text not null check (method in ('existing_account','digilocker_token','id_and_age_declaration','other_lawyer_approved')),
  status           text not null default 'requested'
                   check (status in ('requested','verified','refused','expired','withdrawn')),
  token_hash       bytea not null,                   -- hash of the one-time link token
  evidence_ref     text,                             -- reference/id from the verifier, never the document
  requested_at     timestamptz not null default now(),
  decided_at       timestamptz,
  expires_at       timestamptz not null default now() + interval '7 days'
);
create index on privacy.parental_consents (child_user_id, status);

create table privacy.consent_records (               -- purpose-level consent, append-only
  id               bigserial primary key,
  user_id          uuid not null references auth.users(id) on delete cascade,
  purpose          text not null check (purpose in ('core_service','product_analytics','marketing_email','recruiter_visibility')),
  notice_version   text not null,
  granted          boolean not null,
  granted_by       text not null check (granted_by in ('self','guardian')),
  recorded_at      timestamptz not null default now()
);
create index on privacy.consent_records (user_id, purpose, recorded_at desc);

create table privacy.data_requests (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null,                    -- no FK: must survive the erasure it describes
  kind             text not null check (kind in ('export','erase','correct')),
  status           text not null default 'received' check (status in ('received','in_progress','done','rejected')),
  received_at      timestamptz not null default now(),
  due_at           timestamptz not null default now() + interval '90 days',
  completed_at     timestamptz
);

-- ───────────────────────── catalog ─────────────────────────
create schema catalog;

create table catalog.games (
  id               text primary key,                 -- 'mental_math','probability_arena','make_me_a_market'
  title            text not null,
  enabled          boolean not null default false,
  tier             text not null default 'free' check (tier in ('free','premium')),
  sort_order       smallint not null default 0
);

create table catalog.game_configs (                  -- immutable; a change = a new version
  game_id          text not null references catalog.games(id),
  version          int  not null,
  mode             text not null,                    -- 'warmup','sprint','test_sim','practice','quick','exact','ranked','daily'
  level            smallint not null check (level between 1 and 4),
  rated            boolean not null,
  params           jsonb not null,                   -- validated by the engine's configSchema on publish
  engine_version   text not null,
  season           text not null,
  published_at     timestamptz not null default now(),
  published_by     uuid,
  active           boolean not null default true,
  primary key (game_id, version, mode, level)
);
create unique index one_active_config on catalog.game_configs (game_id, mode, level) where active;

-- ───────────────────────── play ─────────────────────────
create schema play;

create table play.sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  game_id          text not null,
  mode             text not null,
  level            smallint not null,
  config_version   int  not null,
  engine_version   text not null,
  daily_challenge_id uuid,                           -- set for daily mode; seed then comes from the challenge
  seed             bytea,                            -- 32 bytes; NULL for daily (shared seed); never returned before reveal
  seed_hash        bytea not null,
  state            text not null default 'created'
                   check (state in ('created','active','completed','verified','scored','expired','abandoned','rejected')),
  live_state       jsonb not null,                   -- engine state snapshot
  live_state_hash  bytea,
  last_seq         int not null default 0,
  lock_token_hash  bytea,
  next_deadline_at timestamptz,
  created_at       timestamptz not null default now(),
  started_at       timestamptz,
  completed_at     timestamptz,
  foreign key (game_id, config_version, mode, level)
    references catalog.game_configs (game_id, version, mode, level)
);
create index on play.sessions (user_id, created_at desc);
create index open_sessions_by_deadline on play.sessions (next_deadline_at) where state in ('created','active');
create unique index one_daily_attempt on play.sessions (user_id, daily_challenge_id) where daily_challenge_id is not null;

create table play.session_actions (                  -- append-only log, source of truth for replay
  session_id       uuid not null references play.sessions(id) on delete cascade,
  ord              int  not null,                    -- server order of events (client actions and deadlines)
  seq              int,                              -- client seq (1,2,3…); NULL for deadline events
  kind             text not null check (kind in ('client','deadline')),
  check ((kind = 'client') = (seq is not null)),
  server_at        timestamptz not null,             -- for deadline events: the deadline itself
  client_ts        timestamptz,                      -- analytics only, never used for rules
  type             text not null,
  payload          jsonb not null,
  payload_hash     bytea not null,
  response         jsonb,                            -- stored for idempotent retries
  primary key (session_id, ord),
  unique (session_id, seq)
);

-- ───────────────────────── scoring ─────────────────────────
create schema scoring;

create table scoring.results (
  session_id       uuid primary key references play.sessions(id) on delete cascade,
  user_id          uuid not null,
  game_id          text not null,
  mode             text not null,
  level            smallint not null,
  score            numeric(12,4) not null,           -- game score (GDD per game)
  skill            numeric(8,4),                     -- EV score / benchmark where defined
  benchmark        numeric(12,4),
  realised         jsonb,                            -- e.g. P&L, banked points; shown, not rated
  breakdown        jsonb,                            -- per topic / per round decomposition (A5/A6)
  replay_hash      bytea not null,
  scored_at        timestamptz not null default now()
);
create index on scoring.results (user_id, game_id, scored_at desc);

create table scoring.integrity_flags (
  id               bigserial primary key,
  session_id       uuid not null references play.sessions(id) on delete cascade,
  rule             text not null check (rule in ('replay_mismatch','human_speed','likelihood_ratio','rating_velocity','manual')),
  auto_rejected    boolean not null,
  details          jsonb not null,
  status           text not null default 'open' check (status in ('open','cleared','upheld')),
  reviewed_by      uuid,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now()
);
create index on scoring.integrity_flags (status, created_at);

-- ───────────────────────── ratings ─────────────────────────
create schema ratings;

create table ratings.player_ratings (
  user_id          uuid not null references auth.users(id) on delete cascade,
  game_id          text not null,
  rating           numeric(7,2) not null default 1200,
  rated_sessions   int not null default 0,
  updated_at       timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index on ratings.player_ratings (game_id, rating desc);

create table ratings.item_ratings (                  -- Elo items (questions, template instances)
  game_id          text not null,
  item_key         text not null,                    -- e.g. 'T5:3f9a…'
  level            smallint not null,
  rating           numeric(7,2) not null,
  attempts         int not null default 0,
  voided_at        timestamptz,
  primary key (game_id, item_key)
);

create table ratings.item_attempts (
  session_id       uuid not null references play.sessions(id) on delete cascade,
  item_key         text not null,
  game_id          text not null,
  outcome          numeric(3,2) not null check (outcome between 0 and 1),  -- S in GDD 00 §7.3
  latency_ms       int not null,
  misconception    text,                             -- named distractor picked, if any
  primary key (session_id, item_key)
);
create index on ratings.item_attempts (game_id, item_key);

create table ratings.rating_events (                 -- append-only; current rating = replay of these
  id               bigserial primary key,
  user_id          uuid not null references auth.users(id) on delete cascade,
  game_id          text not null,
  session_id       uuid references play.sessions(id) on delete set null,
  before           numeric(7,2) not null,
  after            numeric(7,2) not null,
  k                smallint not null,
  reason           text not null check (reason in ('session','item_void_replay','admin_adjust')),
  created_at       timestamptz not null default now()
);
create index on ratings.rating_events (user_id, game_id, id);

-- ───────────────────────── progression ─────────────────────────
create schema progression;

create table progression.xp_ledger (
  id               bigserial primary key,
  user_id          uuid not null references auth.users(id) on delete cascade,
  game_id          text,
  session_id       uuid references play.sessions(id) on delete set null,
  amount           int not null check (amount >= 0),
  ist_day          date not null,                    -- daily cap (500 per game) enforced per IST day
  reason           text not null,
  created_at       timestamptz not null default now(),
  unique (session_id, reason)                        -- idempotent awards
);
create index on progression.xp_ledger (user_id, game_id, ist_day);

create table progression.achievements (
  id               text primary key,
  title            text not null,
  rule             jsonb not null,
  active           boolean not null default true
);

create table progression.user_achievements (
  user_id          uuid not null references auth.users(id) on delete cascade,
  achievement_id   text not null references progression.achievements(id),
  session_id       uuid,
  earned_at        timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table progression.streaks (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  current_days     int not null default 0,
  best_days        int not null default 0,
  last_ist_day     date
);

-- ───────────────────────── leaderboards ─────────────────────────
create schema leaderboards;

create table leaderboards.daily_challenges (
  id               uuid primary key default gen_random_uuid(),
  game_id          text not null,
  ist_day          date not null,
  config_version   int not null,
  seed             bytea not null,                   -- revealed after closes_at
  seed_hash        bytea not null,
  opens_at         timestamptz not null,
  closes_at        timestamptz not null,
  unique (game_id, ist_day)
);

create table leaderboards.entries (
  board            text not null,                    -- 'global:<game>:<mode>:<level>:<season>', 'daily:<challenge>', 'campus:<college>:<game>:<season>'
  user_id          uuid not null references auth.users(id) on delete cascade,
  value            numeric(12,4) not null,           -- best skill (global) or realised result (daily)
  session_id       uuid not null,
  hidden           boolean not null default false,   -- integrity review pending, or user opted out
  achieved_at      timestamptz not null default now(),
  primary key (board, user_id)
);
create index on leaderboards.entries (board, value desc, achieved_at) where not hidden;

-- ───────────────────────── entitlements ─────────────────────────
create schema entitlements;

create table entitlements.grants (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  tier             text not null check (tier in ('premium','campus_pilot')),
  source           text not null check (source in ('beta_invite','campus_pilot','admin','store_purchase')),
  valid_from       timestamptz not null default now(),
  valid_until      timestamptz,
  external_ref     text                              -- store transaction id later; no billing in MVP
);
create index on entitlements.grants (user_id, valid_until);

-- ───────────────────────── admin ─────────────────────────
create schema admin;

create table admin.roles (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  role             text not null check (role in ('owner','reviewer','content_editor','read_only'))
);

create table admin.audit_log (                       -- append-only
  id               bigserial primary key,
  actor_id         uuid not null,
  action           text not null,
  target           text not null,
  details          jsonb not null default '{}',
  at               timestamptz not null default now()
);

-- ───────────────────────── platform ─────────────────────────
create schema platform;

create table platform.outbox (
  id               bigserial primary key,
  topic            text not null,                    -- 'analytics','email', …
  payload          jsonb not null,
  created_at       timestamptz not null default now(),
  sent_at          timestamptz,
  attempts         int not null default 0
);
create index on platform.outbox (created_at) where sent_at is null;
-- pg-boss creates its own `pgboss` schema at runtime.

-- ───────────────────────── access control ─────────────────────────
-- The API connects as `arena_api` (not the Supabase service role). App clients never query tables.
-- On Supabase: none of these schemas is added to the Data API's exposed schemas, and RLS is
-- enabled with no policies (deny-all) on every table as a backstop.
do $$
declare r record;
begin
  for r in select schemaname, tablename from pg_tables
           where schemaname in ('identity','privacy','catalog','play','scoring','ratings','progression','leaderboards','entitlements','admin','platform')
  loop
    execute format('alter table %I.%I enable row level security', r.schemaname, r.tablename);
  end loop;
end $$;
