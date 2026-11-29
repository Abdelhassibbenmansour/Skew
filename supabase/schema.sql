-- biasly — Supabase schema (source of truth for app data, AGENTS.md §7).
--
-- Run in Supabase Dashboard → SQL Editor. Idempotent: safe to run more than once.
--
-- Access model: every read and write goes through the service-role key,
-- server-side only. RLS is enabled on every table with no policies, so the
-- anon / authenticated roles cannot read or write anything. New public tables
-- are not exposed to the Data API by default (Supabase change, 2026-10-30), so
-- service_role is granted explicit table privileges at the end of this script.
--
-- The `embedding vector(1536)` column is added to article_analyses later
-- (AGENTS.md §20), after pgvector is enabled.

-- ---------------------------------------------------------------------------
-- sources: homepage entry pages to scrape (only active ones are used)
-- ---------------------------------------------------------------------------
create table if not exists public.sources (
  id bigint generated always as identity primary key,
  name text not null,
  listing_url text not null unique
    constraint sources_listing_url_http_check check (listing_url ~* '^https?://'),
  parser_strategy text,
  is_active boolean not null default true,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sources_active_name_idx
  on public.sources (name)
  where is_active;

-- ---------------------------------------------------------------------------
-- articles: valid scraped articles (append-only during scraping)
-- ---------------------------------------------------------------------------
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  source_id bigint not null references public.sources (id) on delete restrict,
  original_url text not null unique,
  canonical_url text unique,
  title text not null
    constraint articles_title_not_blank_check check (length(btrim(title)) > 0),
  image_url text not null,
  published_at timestamptz not null,
  raw_text text not null,
  scraped_at timestamptz not null default now(),
  analyzed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists articles_source_id_idx
  on public.articles (source_id);

-- Home grid: analyzed articles, newest first.
create index if not exists articles_analyzed_published_idx
  on public.articles (published_at desc)
  where analyzed_at is not null;

-- ---------------------------------------------------------------------------
-- article_analyses: one AI analysis per article
-- ---------------------------------------------------------------------------
create table if not exists public.article_analyses (
  id bigint generated always as identity primary key,
  article_id bigint not null unique references public.articles (id) on delete cascade,
  summary text not null,
  sentiment_score numeric(4, 3) not null
    constraint article_analyses_sentiment_score_check check (sentiment_score between -1 and 1),
  sentiment_label text not null
    constraint article_analyses_sentiment_label_check
      check (sentiment_label in ('positive', 'neutral', 'negative')),
  bias_label text not null
    constraint article_analyses_bias_label_check
      check (bias_label in ('left', 'center', 'right', 'mixed', 'unclear')),
  left_percentage smallint not null
    constraint article_analyses_left_percentage_check check (left_percentage between 0 and 100),
  center_percentage smallint not null
    constraint article_analyses_center_percentage_check check (center_percentage between 0 and 100),
  right_percentage smallint not null
    constraint article_analyses_right_percentage_check check (right_percentage between 0 and 100),
  -- Derived, never written by the app: (right − left) / 100.
  bias_score numeric(4, 3)
    generated always as ((right_percentage - left_percentage) / 100.0) stored,
  confidence numeric(4, 3) not null
    constraint article_analyses_confidence_check check (confidence between 0 and 1),
  framing_notes text not null,
  loaded_terms text[] not null default '{}',
  disclaimer text not null,
  model text not null,
  created_at timestamptz not null default now(),
  constraint article_analyses_percentages_sum_check
    check (left_percentage + center_percentage + right_percentage = 100)
);
-- The unique constraint on article_id already indexes the foreign key.

-- ---------------------------------------------------------------------------
-- logs: pipeline / system log entries
-- ---------------------------------------------------------------------------
create table if not exists public.logs (
  id bigint generated always as identity primary key,
  level text not null
    constraint logs_level_check check (level in ('info', 'warn', 'error')),
  scope text not null
    constraint logs_scope_check check (scope in ('scrape', 'analyze', 'scheduler', 'cron', 'system')),
  message text not null,
  context jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists logs_created_at_idx
  on public.logs (created_at desc);

-- ---------------------------------------------------------------------------
-- oxylabs_schedules: one Oxylabs Scheduler schedule per active source
-- Oxylabs IDs are 64-bit integers beyond JS safe range → stored as text (§18).
-- ---------------------------------------------------------------------------
create table if not exists public.oxylabs_schedules (
  id bigint generated always as identity primary key,
  source_id bigint not null unique references public.sources (id) on delete cascade,
  oxylabs_schedule_id text not null unique
    constraint oxylabs_schedules_schedule_id_digits_check check (oxylabs_schedule_id ~ '^\d+$'),
  cron_expression text not null,
  is_active boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- The unique constraint on source_id already indexes the foreign key.

-- ---------------------------------------------------------------------------
-- oxylabs_schedule_runs: processed Oxylabs jobs (unique job id = idempotent)
-- ---------------------------------------------------------------------------
create table if not exists public.oxylabs_schedule_runs (
  id bigint generated always as identity primary key,
  schedule_id bigint not null references public.oxylabs_schedules (id) on delete cascade,
  oxylabs_run_id text,
  oxylabs_job_id text not null unique
    constraint oxylabs_schedule_runs_job_id_digits_check check (oxylabs_job_id ~ '^\d+$'),
  result_status text not null,
  processed_at timestamptz,
  articles_inserted integer not null default 0,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists oxylabs_schedule_runs_schedule_id_idx
  on public.oxylabs_schedule_runs (schedule_id);

-- ---------------------------------------------------------------------------
-- Security: RLS on, no public access, explicit service_role privileges
-- ---------------------------------------------------------------------------
alter table public.sources enable row level security;
alter table public.articles enable row level security;
alter table public.article_analyses enable row level security;
alter table public.logs enable row level security;
alter table public.oxylabs_schedules enable row level security;
alter table public.oxylabs_schedule_runs enable row level security;

revoke all on table
  public.sources,
  public.articles,
  public.article_analyses,
  public.logs,
  public.oxylabs_schedules,
  public.oxylabs_schedule_runs
from anon, authenticated;

grant select, insert, update, delete on table
  public.sources,
  public.articles,
  public.article_analyses,
  public.logs,
  public.oxylabs_schedules,
  public.oxylabs_schedule_runs
to service_role;
