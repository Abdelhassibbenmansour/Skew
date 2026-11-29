# biasly

biasly is an AI-powered news analysis site. It collects real articles from configured news sources, analyzes each one with AI, stores the results in Supabase, and shows readers sentiment and political-framing insights for every story.

Framing results are **AI-estimated from the article text only**. They are not an objective measure of truth or of a publisher's overall stance.

## Features

| Feature | Status |
| --- | --- |
| Home page with news cards (title, source, image, date, sentiment, framing label, left/center/right split, confidence) | ✅ Done |
| News details page with full analysis (summary, sentiment, framing percentages, framing notes, loaded terms, disclaimer) | ✅ Done |
| Clerk authentication (details pages need sign-in) | ✅ Done |
| Supabase schema and data access | ✅ Done |
| Manual scraping pipeline via Oxylabs (`POST /api/scrape`) | ✅ Done |
| AI article analysis (`POST /api/analyze`) | 🚧 Planned |
| Oxylabs Scheduler (hourly homepage scrapes) | 🚧 Planned |
| Vercel Cron pipeline (process scheduled results, then analyze) | 🚧 Planned |
| pgvector related articles | 🚧 Planned |

Articles appear on the home page only after they have been analyzed. Until AI analysis is implemented, scraped articles are stored but not shown.

## Tech stack

- **Next.js 16** (App Router, Cache Components) with TypeScript
- **Clerk** for reader authentication. Supabase Auth is not used.
- **Supabase** (Postgres) as the source of truth for all app data
- **Oxylabs Web Scraper API** for fetching source homepages and article pages
- **Cheerio** for HTML parsing and **Zod** for validation
- **Tailwind CSS** and **shadcn/ui** for the UI
- Planned: **Vercel AI SDK** with the OpenAI provider, **pgvector**, **Oxylabs Scheduler**, **Vercel Cron**

## How it works

```
sources (Supabase)
   │  active homepage URLs
   ▼
Oxylabs ── homepage HTML ──► extract story-card links ──► reject non-article URLs
                                                             │
                                  skip URLs already stored ◄─┘
                                             │
Oxylabs ── article HTML ──► extract + clean + validate ──► insert into articles
                                                             │
                                AI analysis (planned) ◄──────┘
                                             │
                                  article_analyses ──► home page and details page
```

The scraper only uses homepage URLs stored in the `sources` table. It never crawls sub-pages. Candidate links must look like real article URLs for that source. Live pages, video pages, section/category/topic pages, shows, podcasts and product pages are rejected before any detail page is fetched.

Each article must pass a content gate before it is saved:

- an article-specific title
- an image URL
- a published date
- a meaningful body: at least 3 paragraphs or 900 characters after cleanup

Articles are append-only and deduplicated by original and canonical URL.

The UI only displays stored data. It never scrapes, analyzes, or changes pipeline state.

## Project structure

```
app/
  page.tsx                 Home page (news grid)
  articles/[id]/           News details page (requires sign-in)
  sign-in/, sign-up/       Clerk pages
  api/scrape/route.ts      POST: manual scrape (admin secret)
  api/sources/route.ts     GET: list sources
components/                UI components (cards, details page, layout, ui)
lib/
  articles/                Data for pages (cached reads, mapped to view models)
  supabase/                Service-role client, types, queries, row mappers
  oxylabs/                 Oxylabs Realtime client (server-only)
  parsing/                 Link extraction, URL rules, cleanup, validation, per-source strategies
  pipeline/                Scrape orchestration and run logging
  admin/                   Admin secret check for action routes
  limits.ts                Centralized limits
supabase/
  schema.sql               Full database schema (run in the SQL Editor)
  seed-sources.sql         Initial source rows
prompts/                   Implementation prompts for each feature
```

## Getting started

### Prerequisites

- **Node.js 22+**
- A **Supabase** project
- A **Clerk** application
- An **Oxylabs Web Scraper API** user. This is the API user created in the Oxylabs dashboard under *Web Scraper API → Users*, not your dashboard login.

### 1. Install

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

| Variable | Purpose | Exposure |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key | client + server |
| `CLERK_SECRET_KEY` | Clerk secret key | server only |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL` | `/sign-in`, `/sign-up` | client + server |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` / `_SIGN_UP_FALLBACK_REDIRECT_URL` | `/` | client + server |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | client + server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (currently unused) | client + server |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database access | server only |
| `OXY_WSA_USERNAME` / `OXY_WSA_PASSWORD` | Oxylabs Web Scraper API user | server only |
| `BIASLY_ADMIN_SECRET` | Shared secret for action routes | server only |
| `OPENAI_API_KEY` | AI analysis (planned) | server only |
| `ANALYSIS_BATCH_SIZE` | Articles per analysis batch, default 5 (planned) | server only |

Generate a strong admin secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`CRON_SECRET` is injected by Vercel for cron requests. Do not add it to `.env.local`.

### 3. Set up the database

In **Supabase Dashboard → SQL Editor**, run:

1. `supabase/schema.sql`: creates all tables, constraints, indexes, RLS and grants. It is safe to re-run.
2. `supabase/seed-sources.sql`: adds the first source (BBC News).

To add more sources, insert rows with real homepage URLs:

```sql
insert into public.sources (name, listing_url, parser_strategy, is_active)
values ('Source Name', 'https://example-news-site.com', null, true);
```

`parser_strategy` selects the parsing rules in `lib/parsing/strategies/`:

- `bbc` uses BBC-specific rules.
- `null` uses the conservative generic rules.

### 4. Run

```bash
npm run dev
```

Open <http://localhost:3000>. Scrape progress is logged in this terminal, with lines prefixed `[scrape]`.

## API

Action routes require the `x-biasly-admin-secret` header. Missing or wrong secrets get `401`. Never put the secret in the URL.

### `GET /api/sources`

Lists the configured sources.

```bash
curl http://localhost:3000/api/sources
```

### `POST /api/scrape`

Runs the scrape-to-insert pipeline. The body is optional:

| Field | Meaning | Default |
| --- | --- | --- |
| `sources` | Source names to scrape | all active sources |
| `sourceCount` | Take only the first N active sources | no limit |
| `perSourceLimit` | Valid articles to insert per source, 1–20 | 5 |

```bash
curl -X POST http://localhost:3000/api/scrape \
  -H "x-biasly-admin-secret: $BIASLY_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"sources":["BBC News"],"perSourceLimit":2}'
```

The response is a run summary: status, sources checked, candidates found and rejected, duplicates skipped, detail pages scraped, articles inserted/rejected/failed, duration, rejection reasons, and per-source results. An unknown source name returns `400` with the list of available sources.

**Windows PowerShell:** `curl` is an alias for `Invoke-WebRequest` there. Use `Invoke-RestMethod` instead:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/scrape `
  -Headers @{ "x-biasly-admin-secret" = "<secret>" } `
  -ContentType "application/json" `
  -Body '{"sources":["BBC News"],"perSourceLimit":2}' -TimeoutSec 300
```

## Database

| Table | Contents |
| --- | --- |
| `sources` | News sources: name, homepage URL, parser strategy, active flag, logo |
| `articles` | Scraped articles: source, original and canonical URL (unique), title, image, published date, cleaned text, `analyzed_at` |
| `article_analyses` | One analysis per article (see below) |
| `logs` | Pipeline log entries (level, scope, message, JSON context) |
| `oxylabs_schedules` | One Oxylabs schedule per source (planned) |
| `oxylabs_schedule_runs` | Processed Oxylabs scheduler jobs (planned) |

Each `article_analyses` row stores:

- summary
- sentiment score and label
- framing label and left/center/right percentages, which must sum to 100
- a derived `bias_score`
- confidence
- framing notes and loaded terms
- disclaimer
- model name

Every table has row-level security enabled, and the `anon` and `authenticated` roles have no access. All reads and writes go through the service-role key on the server.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build. Prerendering reads from Supabase, so the schema must exist. |
| `npm run start` | Run the production build |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run lint` | ESLint |

## Security

- Secrets are read only in `server-only` modules and are never sent to the browser or logged. This covers the Supabase service-role key, Oxylabs credentials, the OpenAI key and the admin secret.
- Scraping, Oxylabs calls and database writes run only on the server.
- Action routes are protected by `BIASLY_ADMIN_SECRET`, compared in constant time.
- The scraper fetches only homepage URLs stored in `sources` and same-site article links found on them. It never fetches a URL supplied in a request.

## Contributing

Project conventions, architecture rules and the implementation workflow live in [`AGENTS.md`](AGENTS.md). Each feature starts as a prompt in [`prompts/`](prompts/).
