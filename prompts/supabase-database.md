# Prompt: biasly Supabase database and data access

## Goal

Make Supabase the source of truth for biasly app data (AGENTS.md §7):

- write the full initial schema in `supabase/schema.sql` for the six core tables: `sources`, `articles`, `article_analyses`, `logs`, `oxylabs_schedules`, `oxylabs_schedule_runs`
- write a hand-maintained `Database` type in `lib/supabase/types.ts` that matches the schema
- add a server-only service-role Supabase client
- add typed query modules for what the app reads today (home grid, article details, article ids, active sources, logs) and a log writer
- swap `lib/articles/home.ts` and `lib/articles/detail.ts` from mock data to Supabase **without changing any UI component**, then delete the mock data files

Out of scope (later prompts): pgvector / `embedding` column and real related articles (§20), scraping writes, analysis writes, scheduler writes, API routes.

## Skills read

- `AGENTS.md`: §5 (layers), §7 (core tables and fields), §8–10 (sources from DB, dedupe, append-only), §18 (64-bit Oxylabs IDs), §19 (pending-analysis check, label/percentage rules), §20 (embedding comes later, not in the initial schema), §21 (security, env vars, joined-table filter gotcha), §22 (checks)
- `.agents/skills/supabase/SKILL.md`: RLS on every table in exposed schemas; never expose the service-role key; Data API exposure needs explicit `GRANT`s; pin package versions; verify after implementing
- Supabase changelog (fetched 2026-11-29), relevant entries:
  - **2026-04-28 breaking change**: new `public` tables are no longer exposed to the Data API by default, enforced on all projects since 2026-10-30. Tables created by `schema.sql` therefore need an explicit `grant select, insert, update, delete … to service_role`, otherwise supabase-js gets `42501 permission denied`
  - 2026-05-08: client libraries need Node 22+. The local Node is v22.16.0, so this is fine
  - 2026-07-22: version pins in `create extension` are ignored. This matters for §20 later; don't pin a version
- `https://supabase.com/docs/guides/api/securing-your-api.md`: grant pattern for server-only access, `revoke … from anon, authenticated`
- `.claude/skills/supabase-postgres-best-practices`: `schema-primary-keys` (prefer `bigint generated always as identity` over random UUIDv4), `schema-foreign-key-indexes` (index every FK column), plus the constraints, partial-index and RLS-basics rules
- `node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md`: `'use cache'` + `cacheLife` + `cacheTag` at data level; uncached IO must be inside `<Suspense>`
- `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md`: with Cache Components, `generateStaticParams` must return **at least one** param; a placeholder param handled with `notFound()` is the documented fallback
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`: `import 'server-only'` for server modules

## Existing code inspected

- `package.json`: Next 16.4.6, React 19.3, TypeScript 5.9.3. No Supabase packages are installed. Latest `@supabase/supabase-js` is `2.119.2`
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`
- `.env.local`: already defines `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` (only names were read, not values). `.env.example` already lists them
- `lib/articles/types.ts`: UI view models `HomeArticle`, `ArticleDetail` (including `hasEmbedding`), `RelatedArticle`, `SentimentLabel`, `BiasLabel`. **Kept unchanged**
- `lib/articles/home.ts`: `getHomeArticles()`. Contract: analyzed articles only, newest `published_at` first
- `lib/articles/detail.ts`: `getArticleDetail(id)`, `getArticleIds()` (must be non-empty), `getRelatedArticles(articleId)`, `RELATED_ARTICLES_LIMIT = 5`
- `lib/articles/mock-home-articles.ts`, `lib/articles/mock-article-details.ts`: imported only by `home.ts` and `detail.ts`
- `components/articles/news-grid.tsx`: async server component inside `<Suspense>` on the home page, with an empty state that is already built
- `app/articles/[id]/page.tsx`: `generateStaticParams`, `generateMetadata`, `await auth.protect()`, and `getRelatedArticles` called only when `hasEmbedding`
- `lib/format.ts`: `estimateReadMinutes`

## Decisions and assumptions

Correct any of these before approving.

1. **Schema workflow:** a single `supabase/schema.sql` that you run once in Dashboard → SQL Editor, as AGENTS.md §7 describes. The Supabase CLI and migrations folder are not used. The script is idempotent (`create table if not exists`, `create index if not exists`, guarded constraints), so re-running it is safe.
2. **Primary keys:** `bigint generated always as identity`, following best practice. Article URLs become `/articles/123`. The UI keeps `id: string` (via `String(id)`), and `getArticleDetail` returns `null` for any id that isn't a positive integer.
3. **Access model:**
   - every read and write goes through the **service-role client, server-side only**
   - RLS is enabled on all six tables with **no policies**, so `anon` and `authenticated` see nothing
   - `service_role` gets explicit `select, insert, update, delete` grants, and `anon`/`authenticated` are revoked
   - no browser Supabase client is created; `NEXT_PUBLIC_SUPABASE_ANON_KEY` stays in env but is unused for now
   - Clerk remains the only auth (no Supabase Auth)
4. **One analysis per article:** `article_analyses.article_id` is `unique`. PostgREST then embeds it as a single object, which also makes the §19 LEFT JOIN pending check simple.
5. **`bias_score` is a generated column:** `generated always as ((right_percentage - left_percentage) / 100.0) stored`, so it can never disagree with the percentages. Inserts omit it.
6. **Oxylabs IDs are stored as `text`** (`oxylabs_schedule_id`, `oxylabs_job_id`) because they exceed `Number.MAX_SAFE_INTEGER` (§18).
7. **No seed data:** AGENTS.md forbids inventing source URLs. You add real sources yourself. Manual test steps use one clearly fake `example.com` row that you delete afterwards.
8. **Caching:** `getHomeArticles` and `getArticleDetail` use `'use cache'` + `cacheLife('minutes')` + `cacheTag('articles')`, so pages stay fast and later pipeline routes can call `revalidateTag('articles')`. The home grid is already inside `<Suspense>`.
9. **Empty DB at build:** `getArticleIds()` returns up to 20 most recent analyzed ids. If none exist, or Supabase is unreachable at build, it returns `['0']` as a placeholder, which resolves to `notFound()` and keeps the build valid under Cache Components.
10. **Related articles:** the `embedding` column doesn't exist yet (§20). `hasEmbedding` is always `false` and `getRelatedArticles` returns `[]`. Its signature stays so §20 can implement `getRelatedArticles(articleId, embedding)` in `lib/supabase/queries/articles.ts` later.
11. **Query scope:** this task adds only reads the UI uses now, `getActiveSources` and `listSources` (needed by §8 and the scraper), and `writeLog` / `listLogs`. Pipeline write helpers are added with the scraping and analysis prompts, where their input shapes are defined:
    - chunked URL existence check
    - article insert
    - pending-analysis fetch
    - analysis save
12. **Errors:** query functions throw an `Error` with context (`[supabase] getHomeArticles: <message>`) on Supabase errors. "Not found" returns `null`. `writeLog` never throws: it falls back to `console.error`, so logging can't break a pipeline run.

## Files likely to change

- `package.json`, `package-lock.json`: add `@supabase/supabase-js@2.119.2` (exact pin) and `server-only`
- `supabase/schema.sql` (new)
- `lib/supabase/types.ts` (new): `Database` type plus row aliases
- `lib/supabase/server.ts` (new): `getServiceRoleClient()`
- `lib/supabase/env.ts` (new, tiny): reads and validates server env vars
- `lib/supabase/queries/articles.ts` (new): `listAnalyzedArticles`, `getAnalyzedArticleById`, `listAnalyzedArticleIds`
- `lib/supabase/queries/sources.ts` (new): `getActiveSources`, `listSources`
- `lib/supabase/queries/logs.ts` (new): `writeLog`, `listLogs`
- `lib/supabase/mappers.ts` (new): DB row → `HomeArticle` / `ArticleDetail`
- `lib/articles/home.ts`, `lib/articles/detail.ts`: call the queries and mappers instead of mocks
- `lib/articles/mock-home-articles.ts`, `lib/articles/mock-article-details.ts`: **deleted**
- `lib/limits.ts` (new): centralized limits `HOME_ARTICLES_LIMIT = 24`, `STATIC_ARTICLE_IDS_LIMIT = 20`, `URL_IN_FILTER_CHUNK_SIZE = 15` (for the later §9 existence check), `LOGS_LIST_LIMIT = 100`
- `AGENTS.md`: none. `.env.example`: none (all vars already present)

## Implementation requirements

### 1. `supabase/schema.sql`

Header comment: "Run in Supabase Dashboard → SQL Editor. Idempotent." All objects live in `public`, with lowercase snake_case names.

**`sources`**

- `id bigint generated always as identity primary key`
- `name text not null`
- `listing_url text not null unique`, with check `listing_url ~* '^https?://'`
- `parser_strategy text` (nullable)
- `is_active boolean not null default true`
- `logo_url text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- index: partial index on `(name) where is_active`

**`articles`**

- `id` (identity PK)
- `source_id bigint not null references sources(id) on delete restrict`
- `original_url text not null unique`
- `canonical_url text unique` (nullable; nulls are distinct)
- `title text not null`, with check `length(btrim(title)) > 0`
- `image_url text not null`
- `published_at timestamptz not null`
- `raw_text text not null`
- `scraped_at timestamptz not null default now()`
- `analyzed_at timestamptz` (nullable)
- `created_at timestamptz not null default now()`
- indexes:
  - `articles_source_id_idx (source_id)`
  - `articles_analyzed_published_idx (published_at desc) where analyzed_at is not null` (home grid)

**`article_analyses`**

- `id` (identity PK)
- `article_id bigint not null unique references articles(id) on delete cascade`
- `summary text not null`
- `sentiment_score numeric(4,3) not null`, with check between −1 and 1
- `sentiment_label text not null`, with check `in ('positive','neutral','negative')`
- `bias_label text not null`, with check `in ('left','center','right','mixed','unclear')`
- `left_percentage smallint not null`, `center_percentage smallint not null`, `right_percentage smallint not null`, each with check 0–100
- table check: `left_percentage + center_percentage + right_percentage = 100`
- `bias_score numeric(4,3) generated always as ((right_percentage - left_percentage) / 100.0) stored`
- `confidence numeric(4,3) not null`, with check between 0 and 1
- `framing_notes text not null`
- `loaded_terms text[] not null default '{}'`
- `disclaimer text not null`
- `model text not null`
- `created_at timestamptz not null default now()`
- the unique on `article_id` already provides the FK index

**`logs`**

- `id` (identity PK)
- `level text not null`, with check `in ('info','warn','error')`
- `scope text not null`, with check `in ('scrape','analyze','scheduler','cron','system')`
- `message text not null`
- `context jsonb not null default '{}'`
- `created_at timestamptz not null default now()`
- index: `logs_created_at_idx (created_at desc)`

**`oxylabs_schedules`**

- `id` (identity PK)
- `source_id bigint not null unique references sources(id) on delete cascade`
- `oxylabs_schedule_id text not null unique`, with check `~ '^\d+$'`
- `cron_expression text not null`
- `is_active boolean not null default true`
- `last_synced_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

**`oxylabs_schedule_runs`**

- `id` (identity PK)
- `schedule_id bigint not null references oxylabs_schedules(id) on delete cascade`
- `oxylabs_run_id text`
- `oxylabs_job_id text not null unique`, with check `~ '^\d+$'` (makes processing idempotent)
- `result_status text not null` (raw Oxylabs status: `done`, `pending`, `faulted`, …)
- `processed_at timestamptz`
- `articles_inserted integer not null default 0`
- `error text`
- `created_at timestamptz not null default now()`
- index: `oxylabs_schedule_runs_schedule_id_idx (schedule_id)`

**Security block at the end of the script, for each of the six tables:**

```sql
alter table public.<t> enable row level security;
revoke all on table public.<t> from anon, authenticated;
grant select, insert, update, delete on table public.<t> to service_role;
```

Tables use identity columns (not serial), so no sequence grants are needed. No policies, views, functions or triggers are created.

Guard `check` constraints added to existing tables with `do $$ … if not exists (select 1 from pg_constraint …)`. A simpler alternative is to declare the constraints inline in `create table if not exists`, which is acceptable for an initial schema. Prefer inline.

### 2. `lib/supabase/types.ts`

- hand-written `Database` type in the supabase-js generated shape: `public: { Tables: { <t>: { Row; Insert; Update; Relationships } }; Views; Functions; Enums; CompositeTypes }`
- `Insert` omits identity/generated columns (`id`, `bias_score`) and marks defaulted columns optional
- `Relationships` entries are declared with `isOneToOne: true` for `article_analyses.article_id` and `oxylabs_schedules.source_id`, so embedded selects infer objects, not arrays
- export convenience aliases: `SourceRow`, `ArticleRow`, `ArticleAnalysisRow`, `LogRow`, `OxylabsScheduleRow`, `OxylabsScheduleRunRow`, `LogLevel`, `LogScope`
- reuse `SentimentLabel` / `BiasLabel` from `lib/articles/types.ts` for the label columns
- no `any`

### 3. `lib/supabase/env.ts` and `lib/supabase/server.ts`

- both files start with `import 'server-only'`
- `env.ts`: `getSupabaseServerEnv()` reads `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` and throws a clear error naming the missing variable (never printing values)
- `server.ts`: `getServiceRoleClient()` returns a module-level memoized `createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })`

### 4. Query modules (`lib/supabase/queries/*`)

All three files start with `import 'server-only'`, select explicit columns (never `*`), and use typed results.

**`articles.ts`**

- `listAnalyzedArticles(limit)`
  - query: `articles` with `id, title, image_url, published_at, sources(name, logo_url), article_analyses!inner(sentiment_label, bias_label, left_percentage, center_percentage, right_percentage, confidence)`
  - filters: `.not('analyzed_at', 'is', null)`, `.order('published_at', { ascending: false })`, `.limit(limit)`
  - the `!inner` join implements "analysis row exists" (§19). No filter goes on the joined table (§21 gotcha)
- `getAnalyzedArticleById(id: number)`
  - same join, plus `original_url, raw_text, analyzed_at` and the full analysis columns
  - uses `.maybeSingle()` and returns `null` when the row is missing
- `listAnalyzedArticleIds(limit)` returns `number[]`

**`sources.ts`**

- `getActiveSources(options?: { names?: string[]; limit?: number })`
  - selects `id, name, listing_url, parser_strategy, logo_url`
  - filter `is_active = true`, ordered by name
  - when `names` is given, filter `.in('name', names)`. This is a direct column, not a joined table
- `listSources()`: all sources, for the future `GET /api/sources`

**`logs.ts`**

- `writeLog({ level, scope, message, context? })`: inserts one row and never throws
- `listLogs({ limit, scope? })`: newest first, limit capped at `LOGS_LIST_LIMIT`

### 5. `lib/supabase/mappers.ts`

- pure functions `toHomeArticle(row)` and `toArticleDetail(row)` map snake_case to the existing view models
- convert `numeric` values from PostgREST with `Number()` (they may arrive as strings or numbers)
- `id` becomes `String(row.id)`
- `hasEmbedding: false`
- defensive: if the embedded `sources` or `article_analyses` value is missing, skip the row (home) or return `null` (detail), logging a `console.warn` with the article id

### 6. `lib/articles/home.ts` and `lib/articles/detail.ts`

Keep the public function names and signatures so UI files don't change.

**`getHomeArticles()`**

```ts
'use cache'
cacheLife('minutes')
cacheTag('articles')
```

Then `listAnalyzedArticles(HOME_ARTICLES_LIMIT)` mapped through `toHomeArticle`.

**`getArticleDetail(id: string)`**

- validate `/^[1-9]\d*$/`; otherwise return `null`
- then `'use cache'` + `cacheLife('minutes')` + `cacheTag('articles')` → `getAnalyzedArticleById(Number(id))` → `toArticleDetail`

**`getArticleIds()`**

- runs `listAnalyzedArticleIds(STATIC_ARTICLE_IDS_LIMIT)`, wrapped in try/catch
- on empty result or error, return `['0']`, and `console.warn` on error

**`getRelatedArticles(articleId)`**

- returns `[]`, with a comment pointing to AGENTS.md §20
- keep `RELATED_ARTICLES_LIMIT`

Finally, delete both mock files and remove any now-unused imports.

### 7. Install

```
npm install @supabase/supabase-js@2.119.2 server-only --save-exact
```

## Security requirements

- `SUPABASE_SERVICE_ROLE_KEY` is read only in `lib/supabase/env.ts`, which imports `server-only`. A client-component import fails the build
- no `NEXT_PUBLIC_` variable holds a secret; env values are never logged
- RLS is enabled on all six tables; `anon`/`authenticated` have no table privileges
- no `SECURITY DEFINER` functions, no views, no policies that open data
- UI reads stored data only; no mutations from UI paths (§5)
- package versions are pinned and the lockfile is committed

## Acceptance criteria

- `supabase/schema.sql` runs cleanly in the SQL Editor, twice in a row (idempotent)
- all six tables exist with the columns and constraints above, RLS enabled, and no `anon` access
- `lib/supabase/types.ts` matches the schema exactly, including the generated `bias_score` excluded from `Insert`
- home page:
  - empty DB: shows the existing "No analyzed articles yet" empty state with no errors
  - after inserting one test article + analysis: shows that card with correct labels and percentages
- an article with no `article_analyses` row (even if `analyzed_at` is set) does **not** appear on home and its details URL returns 404
- `/articles/<id>` (signed in) renders the full analysis from Supabase; `/articles/abc` and `/articles/999999` return 404
- the DB rejects percentages that don't sum to 100, and rejects out-of-range scores
- no mock data files remain; no UI component files changed
- `npm run typecheck`, `npm run lint`, `npm run build` pass

## Checks to run

```
npm run typecheck
npm run lint
npm run build
```

`build` is included because server modules and data loading changed. Report the exact output of each.

## Manual test steps (to share after implementation)

1. Supabase Dashboard → SQL Editor: paste and run all of `supabase/schema.sql`. Run it a second time and confirm no errors.
2. Table Editor: confirm the six tables exist and each shows "RLS enabled".
3. Run `npm run dev` and open `http://localhost:3000`. Expect the "No analyzed articles yet" empty state.
4. In the SQL Editor, insert a clearly fake test row. The exact SQL will be provided: one `sources` row on `https://example.com`, one `articles` row, one `article_analyses` row with 20/50/30. Reload `/` and expect one card with center framing, 20/50/30.
5. Click the card (sign in if prompted). Expect the full analysis with summary, framing notes, loaded terms and disclaimer. The pages are cached for minutes, so restart the dev server if a change doesn't appear.
6. Constraint check: try inserting an analysis with 50/50/50. Expect a check-constraint error.
7. Pending check: `delete from article_analyses where article_id = <id>;`. Then restart dev and reload `/`. The card disappears and the details URL returns 404, even though `analyzed_at` is still set.
8. Clean up: `delete from articles where original_url like 'https://example.com/%'; delete from sources where listing_url = 'https://example.com';`
9. Add your real sources (name, `listing_url`, optional `parser_strategy`, `logo_url`) with `insert into sources …` in the SQL Editor.
