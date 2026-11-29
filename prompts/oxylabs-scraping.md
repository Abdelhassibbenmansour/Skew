# Prompt: biasly manual Oxylabs scraping pipeline

## Goal

Implement the manual **scrape-to-insert pipeline** (AGENTS.md §9) and trigger it with `POST /api/scrape` (§16):

1. Load the selected active sources from Supabase.
2. Fetch each source's homepage live through the Oxylabs Web Scraper API (Realtime, `universal`).
3. Extract story-card links and reject non-article URLs.
4. Dedupe the candidate URLs and skip those already stored.
5. Scrape article detail pages and run the validation and cleanup gate.
6. Insert only valid articles, append-only.
7. Emit run logging and return a summary object.

Also in scope:

- `GET /api/sources`: a small read route listing source names (§8, §14)
- `supabase/seed-sources.sql`: seeds the first source, BBC News

Out of scope (later prompts): Oxylabs Scheduler and the schedule/run routes, Vercel Cron, AI analysis, pgvector. This pipeline is written so the scheduler can reuse it unchanged: homepage HTML comes from an injected provider (§18).

## Skills read

- `AGENTS.md`:
  - §5 (layers)
  - §8 (source selection)
  - §9 (pipeline, the URL existence check, the article content gate, run logging, the non-article reject list)
  - §10 (append-only, dedupe)
  - §11–13 (link extraction, URL filtering, validation and cleanup)
  - §14–17 (POST, admin secret, logs, test output)
  - §18 (scheduler reuses this pipeline)
  - §21 (security, env, the joined-table filter gotcha)
  - §22 (checks)
- `.agents/skills/web-scraper-api/SKILL.md`, `examples.md`, `sources.md`. The user's message calls it `oxylabs-web-scraper`; it is installed as `web-scraper-api`. What it covers:
  - Basic auth with `OXY_WSA_USERNAME` / `OXY_WSA_PASSWORD`
  - `POST https://realtime.oxylabs.io/v1/queries` with `{ source: "universal", url }`
  - Response shape `{ results: [{ content, status_code, url, job_id }] }`
  - Error codes 400 / 401 / 403 / 429
  - `render: "html"` only for JS-heavy pages; client timeout near 180 s for rendered requests
- `.agents/skills/supabase/SKILL.md`: service-role key server-only; verify with a real query after implementing; recover rather than loop on errors
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`: `POST(request: Request)`. With Cache Components, a `GET` handler that reads the DB runs at request time
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/maxDuration.md`: `export const maxDuration` in `route.ts`

## Existing code inspected

- `lib/supabase/server.ts`: `getServiceRoleClient()` (server-only, memoized)
- `lib/supabase/types.ts`: `ArticlesInsert` requires `source_id, original_url, title, image_url, published_at, raw_text`
- `lib/supabase/queries/sources.ts`: `getActiveSources({ names?, limit? })` returns `id, name, listing_url, parser_strategy, logo_url`
- `lib/supabase/queries/articles.ts`: only read queries so far
- `lib/supabase/queries/logs.ts`: `writeLog({ level, scope: 'scrape', message, context })`, which never throws
- `lib/limits.ts`: `URL_IN_FILTER_CHUNK_SIZE = 15` already exists
- `supabase/schema.sql`: `articles.original_url` and `canonical_url` are both `unique`
- Supabase project, live check:
  - `sources` is **empty**
  - `articles` has 0 rows
- `.env.local`:
  - `OXY_WSA_USERNAME` / `OXY_WSA_PASSWORD` are set
  - **`BIASLY_ADMIN_SECRET` is not set**; you add it, see the manual test steps
- `package.json`:
  - `cheerio` is not installed (latest `1.2.0`)
  - `zod` is only a transitive dependency (`4.6.7`), so it gets added directly

## Decisions and assumptions

Correct any of these before approving.

1. **First source: BBC News, homepage `https://www.bbc.com/news`, `parser_strategy = 'bbc'`.** You picked BBC News and a seed file, but no URL was given. This is BBC's public news homepage. Change it here if you want a different entry page. The seed uses `on conflict (listing_url) do nothing`, so it's safe to re-run.
2. **Parser strategies** are a small registry keyed by `sources.parser_strategy`:
   - `bbc`: source-specific URL rules and body selectors
   - `generic` (also used when `parser_strategy` is null): conservative rules, so you can add more outlets later without new code; site-specific strategies can be added as needed
3. **Default limits** (centralized in `lib/limits.ts`):
   - `5` valid articles per source
   - at most `perSourceLimit × 3` detail pages attempted per source, which caps Oxylabs cost when many candidates fail validation
   - detail scraping concurrency of `3`
   - `20` maximum per source on a request
   - Oxylabs request timeout of `120 s`, with one retry on 429 / 5xx / network errors
4. **No JS rendering** by default. Plain `universal` HTML fetches are cheaper and faster, and BBC serves server-rendered HTML. A strategy can opt into `render: "html"` later if needed.
5. **Request body** for `POST /api/scrape`, validated with Zod, all optional:
   ```json
   { "sources": ["BBC News"], "sourceCount": 3, "perSourceLimit": 5 }
   ```
   - `sources`: source names, exact match on active sources
   - `sourceCount`: take the first N active sources by name
   - `perSourceLimit`: 1–20
   - empty body: all active sources and 5 per source (§8, §16)
   - if `sources` matches nothing: `400` with the list of available active source names
6. **Response** is the §9 summary object, synchronous; there is no run-id polling (§16). The route sets `maxDuration = 300`.
7. **`GET /api/sources`** returns `{ sources: [{ name, listing_url, is_active }] }` with no secret, because it is a read route (§14–15) and the data isn't sensitive.
8. **Insert behaviour:**
   - insert one article at a time, so a single bad row can't fail a batch
   - a unique violation (`23505`) on `original_url` or `canonical_url` counts as a duplicate skip, not an error (it can happen if two runs overlap)
   - `analyzed_at` stays null
   - the cache is not revalidated: articles only appear after analysis, which a later prompt adds
9. **Run logging** goes to the server console (neat `[scrape]` lines). The `logs` table gets three kinds of entry, via `writeLog`, without failing the run:
   - scrape started
   - one entry per source-level error
   - the final summary, as `context`
10. **Live verification during implementation:** to confirm the BBC selectors on real HTML, I will make up to **3 Oxylabs requests** (BBC homepage plus 1–2 article pages) through a scratch script, without inserting anything. After that, I'll run one real `POST /api/scrape` with `perSourceLimit: 2`, which inserts up to 2 real BBC articles into your Supabase. Say so if you don't want either of these.

## Files likely to change

- `package.json`, `package-lock.json`: add `cheerio@1.2.0`, `zod@4.6.7` (exact pins)
- `lib/limits.ts`: add scrape limits
- `lib/admin/auth.ts` (new): `isAdminRequest(request)`, a timing-safe compare of `x-biasly-admin-secret` against `BIASLY_ADMIN_SECRET`
- `lib/oxylabs/env.ts`, `lib/oxylabs/client.ts` (new): `fetchPageHtml(url, options?)`
- `lib/parsing/`, all new:
  - `types.ts`
  - `url.ts` (normalize, same-site check)
  - `reject-list.ts` (the non-article reject list as URL and title patterns)
  - `homepage-links.ts`
  - `article.ts` (detail extraction)
  - `cleanup.ts`
  - `validate.ts` (the article content gate)
  - `strategies/index.ts`, `strategies/bbc.ts`, `strategies/generic.ts`
- `lib/pipeline/`, all new:
  - `scrape.ts`: `runScrapePipeline`
  - `run-logger.ts`: console + summary + `writeLog`
  - `types.ts`: `ScrapeSummary`, `RejectionReason`
- `lib/supabase/queries/articles.ts`: add `findExistingArticleUrls(urls)` and `insertArticle(row)`
- `app/api/scrape/route.ts` (new), `app/api/sources/route.ts` (new)
- `supabase/seed-sources.sql` (new)
- `.env.example`, `AGENTS.md` §21 table: no change, since every variable is already listed

## Implementation requirements

### 1. Oxylabs client (`lib/oxylabs/*`, `import 'server-only'`)

- `fetchPageHtml(url, { render?: boolean })` returns `{ html, statusCode, finalUrl }`, or throws `OxylabsError` with a status and a short message
- request: `POST https://realtime.oxylabs.io/v1/queries`
  - Basic auth built with `Buffer.from(user:pass).toString('base64')`
  - body `{ source: 'universal', url, ...(render ? { render: 'html' } : {}) }`
  - `AbortSignal.timeout(OXYLABS_TIMEOUT_MS)`
- validate the response with Zod: `results[0].content` must be a string, plus `status_code`
- treat a target `status_code` ≥ 400 as a failure
- retry once after 2 s on 429, 5xx or network errors; never retry 400, 401 or 403
- never log credentials or full HTML; log the URL, status and duration only

### 2. URL handling (`lib/parsing/url.ts`)

`normalizeUrl(href, base)`:

- resolve the URL against `base`
- require `https?:`
- drop the hash and tracking parameters (`utm_*`, `at_*`, `ocid`, `cmp`, `fbclid`, `gclid`)
- lowercase the host and strip the trailing slash
- return `null` for `mailto:`, `javascript:` and similar schemes

Also add `isSameSite(url, allowedHosts)`.

### 3. Non-article reject list (`lib/parsing/reject-list.ts`)

- one exported list encoding every item of the §9 reject list as path patterns. Examples:
  - `/(category|section|sections|topic|topics|tag|tags|author|authors|people|search)/`
  - `/live/`, `/video(s)?/`, `/av/`, `/podcast(s)?/`, `/show(s)?/`, `/program(me)?s?/`, `/games?/`
  - `/newsletter(s)?`, `/subscribe`, `/account`, `/help`, `/about`, `/contact`, `/careers`, `/shop`, `/product(s)?/`, `/review(s)?/`
  - file extensions `.pdf`, `.jpg`, …
- also a generic-title list for validation, e.g. "Home", "Live", "Latest news", "Video", or the source name alone
- add a comment that the canonical list lives in AGENTS.md §9 and this file mirrors it

### 4. Strategies (`lib/parsing/strategies/*`)

```ts
type ParserStrategy = {
  allowedHosts(source): string[];
  isArticleUrl(url: URL): boolean;
  storyCardSelector: string;     // homepage scope for links
  bodySelector: string | null;   // detail body paragraphs; null → generic
};
```

**`bbc`:**

- hosts: `www.bbc.com`, `www.bbc.co.uk`
- keep only `^/news/articles/[a-z0-9]{8,}$` (current format) or `^/news/[a-z0-9-]+-\d{7,}$` (legacy id format)
- reject anything under `/sport`, `/news/live`, `/news/videos`, `/news/av`, `/news/topics`, `/iplayer`, `/sounds`, `/weather`, `/programmes`, `/reel`, `/future`, `/travel`, `/worklife`, `/culture`, `/newsletters`
- story-card links come from `main`, preferring `[data-testid*="card"] a[href]`, falling back to `main a[href]`
- body: `[data-component="text-block"] p`, then `article p`
- **verify these selectors against the live HTML (decision 10)** and adjust them, recording what was verified in a code comment

**`generic`:**

- host must match the `listing_url` host (with or without `www.`)
- keep only if one of these holds:
  - the path has a date segment `/\d{4}/\d{2}/(\d{2}/)?`
  - the last segment is a slug of ≥ 4 hyphenated words
  - the path contains a numeric id of ≥ 6 digits
- reject a path depth below 2 and anything on the reject list
- uncertain cases are rejected (§12)

### 5. Homepage link extraction (`lib/parsing/homepage-links.ts`)

- load the HTML with Cheerio
- remove `header, nav, footer, aside, [role=navigation], [role=banner], [role=contentinfo], form`
- select links within the strategy's `storyCardSelector`
- keep only links whose visible text or `aria-label` has ≥ 20 characters (story headlines, not menu labels)
- normalize, same-site check, dedupe
- return `{ candidates: string[], rejected: Array<{ url, reason }> }`. Rejection reasons:
  - `off_site`
  - `reject_list`
  - `not_article_pattern`
  - `homepage_url`

### 6. Article extraction (`lib/parsing/article.ts`)

`extractArticle(html, pageUrl, strategy)` returns `{ title, canonicalUrl, imageUrl, publishedAt, paragraphs }`, with each field nullable.

- **JSON-LD first:** parse every `script[type="application/ld+json"]`, safely and with `@graph` support, and take the first `NewsArticle`, `Article` or `ReportageNewsArticle` entry for `headline`, `datePublished`, `image`, `url`
- **meta fallbacks:**
  - title: `og:title`, then `h1`
  - date: `article:published_time`, then `time[datetime]`
  - image: `og:image`, then `twitter:image`
  - canonical: `link[rel=canonical]`
- resolve the image and canonical URLs as absolute https URLs
- parse dates with `Date` and store them as ISO strings

### 7. Cleanup (`lib/parsing/cleanup.ts`)

- before reading paragraphs, remove:
  - `script, style, noscript, iframe, svg, form, button, figure figcaption`
  - elements whose class, id or `data-component` matches ad, newsletter, subscribe, related, most-read, most-viewed, share, social, promo, `links-block`
  - nav, header, footer
- per paragraph:
  - collapse whitespace
  - drop text under 40 characters
  - drop lines matching share/subscription/"Load more"/"Copy link"/"Follow"/"Sign up"/`Image source`/`Getty Images`-only captions, JS error text, or CSS-dump heuristics (`{`…`}` with `:`, or many `.class` tokens)
  - dedupe repeated paragraphs
- if exactly one paragraph is longer than 1,200 characters, split it at sentence boundaries into chunks of about 3 sentences (§13)
- `raw_text` is the paragraphs joined with `\n\n` (the UI's `ArticleBody` already splits on blank lines)

### 8. Article content gate (`lib/parsing/validate.ts`)

`validateArticle(extracted, { pageUrl, source, strategy })` returns `{ ok: true, article } | { ok: false, reason }`.

| Reason | When the article is rejected |
|---|---|
| `missing_title` | no title |
| `generic_title` | the title is under 20 characters, has fewer than 4 words, matches a generic title, or equals the source name |
| `missing_image` | no image URL |
| `missing_published_date` | no date, or the date is unparseable |
| `future_date` | the date is more than 1 day ahead |
| `canonical_not_article` | the canonical URL exists but fails `strategy.isArticleUrl`, or is off-site |
| `thin_body` | not (≥ 3 paragraphs or ≥ 900 characters after cleanup) |
| `mostly_links` | the paragraphs are dominated by link text: linked characters over 50% of body characters |

The output article is typed as `ArticlesInsert` minus `source_id`:

- `original_url` is the normalized candidate URL
- `canonical_url` is the normalized canonical URL, or null

### 9. DB helpers (`lib/supabase/queries/articles.ts`)

**`findExistingArticleUrls(urls: string[]): Promise<Set<string>>`**

- chunk the URLs by `URL_IN_FILTER_CHUNK_SIZE` (15, per §9)
- for each chunk, run two queries:
  - `.select('original_url, canonical_url').in('original_url', chunk)`
  - the same with `.in('canonical_url', chunk)`
- return every matched URL

**`insertArticle(row: ArticlesInsert)`** returns `'inserted' | 'duplicate'`. It throws on any other error:

- `.insert(row)`
- Postgres code `23505` → `'duplicate'`

Neither helper filters on a joined table (§21).

### 10. Pipeline (`lib/pipeline/scrape.ts`, `run-logger.ts`, `types.ts`)

```ts
type HomepageHtmlProvider = (source: ActiveSource) => Promise<string>;
runScrapePipeline({ sources, perSourceLimit, getHomepageHtml, trigger: 'manual' | 'scheduler' }): Promise<ScrapeSummary>
```

Manual scraping passes `(s) => fetchPageHtml(s.listing_url).then(r => r.html)`. The scheduler later passes completed job HTML.

**Per source, sequentially:**

1. Get the homepage HTML.
2. Extract candidates.
3. Remove known URLs with `findExistingArticleUrls`.
4. Walk the remaining candidates in order, with concurrency 3, until `perSourceLimit` valid inserts or the attempt cap is reached.
5. For each candidate:
   - `fetchPageHtml`, then extract, then validate
   - also re-check the canonical URL against the existing set
   - then `insertArticle`
6. A source-level failure (homepage fetch or parse) is logged and counted, and the run continues with the next source.
7. A detail-page failure counts as `articles_failed` with its reason.

**Run logging (§9)** prints one-line console messages prefixed `[scrape]` for each step listed in §9:

- scrape started
- selected sources
- per-source start
- homepage fetched
- candidate links found
- candidates rejected before detail scrape
- duplicates skipped
- detail pages scraped
- articles inserted
- articles rejected after validation
- source-level errors
- scrape completed or failed

At the end it prints the summary with `console.log` and persists it via `writeLog`. The summary type is:

```ts
type ScrapeSummary = {
  status: 'completed' | 'completed_with_errors' | 'failed';
  trigger: 'manual' | 'scheduler';
  sourcesChecked: number;
  candidatesFound: number;
  candidatesRejected: number;
  duplicatesSkipped: number;
  detailPagesScraped: number;
  articlesInserted: number;
  articlesRejected: number;
  articlesFailed: number;
  durationMs: number;
  rejectionReasons: Record<string, number>;
  perSource: Array<{ source: string; inserted: number; error: string | null }>;
};
```

`status` is computed as follows:

- `failed`: every source errored
- `completed_with_errors`: some sources errored
- `completed`: no source errored

### 11. Routes

**`app/api/scrape/route.ts`**

- `export const maxDuration = 300`
- `POST` only:
  - `isAdminRequest`, else `401 { error: 'Unauthorized' }`
  - parse the JSON body with Zod (an empty or missing body is allowed); `400` on invalid input
  - `getActiveSources({ names, limit: sourceCount })`; an empty result gives `400 { error, availableSources }`
  - `runScrapePipeline`
  - `200` with the summary
- an unexpected error gives `500 { error: 'Scrape failed' }`, with no internals leaked; details are logged server-side
- keep the handler thin: about 40 lines, logic lives in `lib/`

**`app/api/sources/route.ts`**

- `GET` returns `{ sources: [{ name, listing_url, is_active }] }` via `listSources()`

**`lib/admin/auth.ts`**

- missing env secret: the request is denied
- compare with `crypto.timingSafeEqual` on equal-length buffers
- never read the secret from the query string

### 12. Seed (`supabase/seed-sources.sql`)

```sql
insert into public.sources (name, listing_url, parser_strategy, is_active)
values ('BBC News', 'https://www.bbc.com/news', 'bbc', true)
on conflict (listing_url) do nothing;
```

Add a header comment: run in the SQL Editor; add more sources the same way, with real homepage URLs only.

## Security requirements

- Oxylabs credentials, `SUPABASE_SERVICE_ROLE_KEY` and `BIASLY_ADMIN_SECRET` are read only in `server-only` modules and never logged or returned
- `POST /api/scrape` requires `x-biasly-admin-secret` and returns `401` when it is missing or wrong; the secret is never in the URL
- no scraping, Oxylabs or DB-write code is reachable from client components
- only URLs from Supabase `sources` and same-site candidates extracted from their homepages are fetched; no user-supplied URL is ever fetched
- error responses don't leak stack traces or upstream bodies

## Acceptance criteria

- `POST /api/scrape` without the header, or with a wrong one, returns `401`
- with the correct header and `{}`, it scrapes all active sources at up to 5 per source and returns the summary with every §9 field
- `{ "sources": ["Nope"] }` returns `400` with `availableSources`
- inserted rows are real BBC article pages with:
  - title, `image_url`, `published_at`
  - clean `raw_text`: no nav, share, newsletter or related text
  - `analyzed_at` null
- no homepage, section, live, video or sport URLs appear in `articles`
- re-running the same request inserts 0 duplicates and the summary shows `duplicatesSkipped` > 0
- the console shows `[scrape]` progress lines plus the final summary object, and the `logs` table has the start and summary rows
- the existing article table is never deleted or reset
- `npm run typecheck`, `npm run lint` and `npm run build` pass

## Checks to run

```
npm run typecheck
npm run lint
npm run build
```

`build` is needed because new routes and server modules are added. Report the exact output.

## Manual test steps (to share after implementation)

1. Add a long random admin secret to `.env.local`:
   ```
   BIASLY_ADMIN_SECRET=<paste the output of: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
   ```
2. Supabase SQL Editor: run `supabase/seed-sources.sql`.
3. `npm run dev`. Keep this terminal visible; scrape progress is logged there.
4. List sources:
   `curl http://localhost:3000/api/sources`
5. Unauthorized check, which should return `401`:
   `curl -i -X POST http://localhost:3000/api/scrape`
6. Small scrape:
   ```
   curl -X POST http://localhost:3000/api/scrape \
     -H "x-biasly-admin-secret: <your secret>" \
     -H "Content-Type: application/json" \
     -d '{"sources":["BBC News"],"perSourceLimit":2}'
   ```
7. Default scrape (all active sources, 5 per source):
   ```
   curl -X POST http://localhost:3000/api/scrape \
     -H "x-biasly-admin-secret: <your secret>" \
     -H "Content-Type: application/json" \
     -d '{}'
   ```
8. Re-run step 6. Expect `articlesInserted: 0` and `duplicatesSkipped` > 0.
9. In Supabase Table Editor → `articles`, spot-check `title`, `image_url`, `published_at` and `raw_text`. Then check `logs`.
10. Articles won't appear on the home page until AI analysis runs; that is the next prompt (`prompts/ai-analysis.md`).
