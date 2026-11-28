# Prompt: biasly news details page UI

## Goal

Build the news details page at `/articles/[id]` from the attached mock. It has:

- a two-column layout: the article on the left and an analysis sidebar on the right
- an article header (meta, title, byline row, actions)
- a hero image with credit, a bias distribution card, and the article body
- related stories and a subscribe CTA

It shows the **full AI analysis** required by AGENTS.md §19: summary, sentiment, framing percentages, confidence, framing notes, loaded terms, and disclaimer.

As with the home page, data comes from **typed mock data** behind query-shaped functions (`getArticleDetail(id)`, `getRelatedArticles(id)`). A later Supabase/pgvector task swaps only those function bodies.

## Skills read

- `AGENTS.md`: §5 (layers), §7 (article and analysis fields), §19 (details page requirements, AI-estimated framing), §20 (related articles: up to 5, hidden without an embedding), §21, §22
- `node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md`: with Cache Components, dynamic `params` are runtime data. Use `generateStaticParams` for known IDs, and await `params` below a `<Suspense>` boundary so the static shell still prerenders.
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/{dynamic-routes,not-found,page}.md`, to be read again during implementation for exact `PageProps`, `notFound()`, and `generateMetadata` usage
- `prompts/design-system.md` and `prompts/home-page-ui.md`, for the established tokens, primitives, and mock-data decisions
- `clerk`, `supabase`, and `ai-sdk` are not used yet: there is no auth gating, the data is mocked, and no model calls are made.

## Existing code inspected

- `lib/articles/{types,home,mock-home-articles}.ts`: the `HomeArticle` view model and 12 mock articles (`mock-01`…`mock-12`). Cards already link to `/articles/{id}`.
- `components/ui/{bias-meter,card,chip,button,container}.tsx`, `components/brand/logo.tsx`
- `components/layout/{site-header,site-footer,main-menu,nav-link,topic-bar}.tsx`: these provide the app shell, so the header, chip bar, and footer already appear on this page
- `lib/format.ts`: `formatPublishedDate`, `formatConfidence`, `formatLabel`
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`

## Decisions and assumptions

These follow the precedent set on the home page: a visual match, using only data that exists in the AGENTS.md data model. Correct anything here before approving.

1. **Mock data now, shaped like the future DB join.**
   - Add an `ArticleDetail` type: the `HomeArticle` fields plus `originalUrl`, `rawText` (paragraphs separated by blank lines), `analyzedAt`, and an `analysis` extended with `summary`, `sentimentScore`, `biasScore`, `framingNotes`, `loadedTerms: string[]`, `disclaimer`, `model`, and `hasEmbedding: boolean`.
   - Mock details are generated for **all 12 existing mock IDs** by merging the home mock with per-article body, summary, and analysis text, so every card click works. The content stays fictional, with no real people or outlets.
2. **Mock elements that don't exist in our data model are adapted, not faked.**
   - Author byline ("By David Morgan") → `By {source name}`. Articles store no author.
   - Read time ("12 min read") → computed deterministically from `rawText` word count at 220 wpm. Kept.
   - Photo caption and credit → `Image: {source name}`. No caption field exists.
   - Bias Distribution card's "12 sources" → `AI-estimated · Confidence 72%`. We store one source per article.
   - Sidebar "Bias Analysis": "Right 49%" stays, computed from the strongest percentage plus the `bias_label`. "Based on 12 balanced sources" becomes `Confidence 72% · Sentiment: Neutral (−0.12)`. The explanatory paragraph becomes the stored `disclaimer`. The "How We Analyze Bias" button is dropped (no such page).
   - Sidebar "AI Summary": the stored `summary` renders as a bullet list. Each newline-separated line is one bullet; a single line renders as a paragraph. "Generated {analyzedAt date}" plus read time for the summary. "AI summaries can make mistakes." is kept. "Provide Feedback" is dropped (no feedback feature).
   - Sidebar "Source Breakdown" (multi-source, top sources list) is **replaced by a "Framing Notes" card** with the same visual shell. It holds the `framing_notes` text plus `loaded_terms` as small chips, and shows the `model` name in a caption. Framing notes and loaded terms are required by §19 and absent from the mock, and multi-source data doesn't exist.
3. **Actions row.**
   - Mock: Save / Share / ⋯.
   - **Share:** a small client component. It uses `navigator.share` when available, otherwise copies the URL to the clipboard and shows "Link copied" for 2s.
   - **"Read original":** an external link to `originalUrl` with the Lucide `ExternalLink` icon, `target="_blank" rel="noopener noreferrer"`. It replaces Save, because Save needs user features that don't exist yet.
   - **⋯:** dropped.
4. **Related Stories (§20).**
   - Shows **up to 5** related articles (AGENTS.md caps it at 5; the mock shows 6) in the mock's 2-column list style: a thumbnail, meta, title, and date plus read time.
   - The section is **hidden when `hasEmbedding` is false**. At least one mock article has `hasEmbedding: false` to exercise this.
   - `getRelatedArticles(articleId)` currently returns other mock articles (deterministic: those sharing the most framing similarity, i.e. sorted by L1 distance of the percentages, excluding the current one). The pgvector task replaces the body with the cosine-distance query.
5. **"Stay Informed. Stay Balanced." CTA.** Kept visually, but **without an email input**: there's no newsletter backend, and a form that collects emails and silently drops them would mislead users. It renders the heading, subtext, and a primary `Subscribe` link to the placeholder `/subscribe`, consistent with the header button.
6. **Routing and rendering under Cache Components.**
   - `app/articles/[id]/page.tsx` isn't async at the top level. It renders a `Suspense` boundary with a skeleton and passes the `params` promise to an async `ArticleDetailView`, which awaits the id and loads data. An unknown id calls `notFound()`.
   - `generateStaticParams` returns the mock IDs (later: recent article IDs).
   - `generateMetadata` sets `title: "{article title} · biasly News"` and `description: {first summary line}`.
   - The exact API shapes get verified against the Next docs during implementation.
7. **Unoptimized images.** Same as the home page: `next/image` with `unoptimized`.
8. **No new color or type tokens.** Framing color mapping for labels: left → `text-bias-left`, right → `text-bias-right`, center/mixed/unclear → `text-ink`.

## Files likely to change

- `lib/articles/types.ts`: add `ArticleDetail`, `RelatedArticle`
- `lib/articles/mock-article-details.ts` (new): per-ID body, summary, and analysis text
- `lib/articles/detail.ts` (new): `getArticleDetail(id)`, `getRelatedArticles(id)`, `getArticleIds()`
- `lib/format.ts`: add `estimateReadMinutes(text)`, `formatSentimentScore(score)`, `getDominantFraming(analysis)`
- `app/articles/[id]/page.tsx` (new)
- `app/articles/[id]/not-found.tsx` (new): a simple "Article not found" message with a link home
- `components/article-detail/article-header.tsx` (new)
- `components/article-detail/share-button.tsx` (new, client)
- `components/article-detail/bias-distribution-card.tsx` (new)
- `components/article-detail/article-body.tsx` (new)
- `components/article-detail/related-stories.tsx` (new)
- `components/article-detail/subscribe-cta.tsx` (new)
- `components/article-detail/sidebar-card.tsx` (new): the shared sidebar shell (title, info icon with tooltip, body)
- `components/article-detail/bias-analysis-card.tsx` (new)
- `components/article-detail/ai-summary-card.tsx` (new)
- `components/article-detail/framing-notes-card.tsx` (new)
- `components/article-detail/article-detail-skeleton.tsx` (new)

## Implementation requirements

### Layout (visual interpretation)

**Page and grid**

- The page background stays `bg-background` (white), as in the mock, which shows a light canvas with no grey surface behind the article.
- `Container` with `py-8 md:py-10`.
- Grid: `grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]`. The left column is the article, at about 65% of the 1280px container. The right is the sidebar, 360px wide.
- DOM order is article column → sidebar, so below `lg` mobile reads the article (including Related Stories), then the analysis cards.
- Related Stories sits inside the left column. The Subscribe CTA sits below the grid at full container width, as in the mock.

**Article header**

- Meta: `CardMeta` with `[source name, published date]`, `text-body-sm`.
- Title: `<h1>` `text-h1`, `mt-2`, max about 2–3 lines.
- Byline row: `mt-4 flex flex-wrap items-center justify-between gap-3 text-body-sm`.
  - Left: `By {source}` (`font-medium text-ink`), then `|` dividers in `text-border`, the date, and "N min read" in `text-ink-muted`.
  - Right: "Read original ↗" (text button style) plus Share (text button with the Lucide `Share2` icon), `gap-4`, with a vertical divider between them.

**Hero image**

- `mt-6`, `relative aspect-video rounded-md overflow-hidden bg-background-secondary`, `object-cover`, `alt={title}`, `priority`.
- Credit underneath: `mt-2 text-caption text-ink-muted` reading `Image: {source name}`.

**Bias Distribution card**

- `mt-6 rounded-lg border border-border bg-white p-4`.
- Header: `text-body-sm font-semibold` "Bias Distribution", plus an `Info` icon (16px, `text-ink-muted`) with `title` set to the disclaimer.
- `BiasMeter size="md"` with `mt-3`.
- Footer line: `mt-3 text-body-sm font-medium` reading `AI-estimated · Confidence 72%`. When confidence is null, it reads `AI-estimated`.

**Body**

- `mt-8 flex flex-col gap-5 text-body-lg text-ink`, max line length about 70ch.
- Paragraphs come from `rawText.split(/\n{2,}/)`, trimmed, with empty paragraphs skipped. Plain text only: no HTML injection, no `dangerouslySetInnerHTML`.

**Related Stories**

- `mt-10 border-t border-divider pt-8`, with `<h2>` in `text-h4 font-semibold` reading "Related Stories".
- Grid: `mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2`.
- Each item is a `Link` to `/articles/{id}`, `flex gap-4`:
  - Thumbnail: `relative h-[72px] w-[110px] shrink-0 rounded-md overflow-hidden`.
  - Meta: `text-caption text-ink-muted`.
  - Title: `text-body font-semibold line-clamp-2`, with `group-hover:underline`.
  - Date and read time: `text-caption text-ink-muted`.

**Sidebar**

- `flex flex-col gap-6`. The column is `lg:self-start`; it isn't sticky, because the mock isn't.
- `SidebarCard`: `rounded-lg border border-border bg-white p-5`. The header row holds the `<h2>` in `text-h3`, plus a right-aligned `Info` icon (20px) with `title`/`aria-label`.
- **Bias Analysis**
  - Eyebrow `text-body-sm font-semibold` "Overall framing (AI-estimated)".
  - Value: `text-h2 font-semibold`, colored by framing (e.g. "Right 49%"). For a `mixed`/`unclear` label it shows "Mixed" or "Unclear" plus the dominant percentage.
  - Sub-line: `text-body-sm text-bias-right` in the mock; use `text-ink-muted` with confidence and sentiment.
  - Divider, then three rows in `grid grid-cols-[1fr_auto_96px] items-center gap-3 py-2 text-body-sm`, each divided by `border-divider`:
    - label (Left/Center/Right)
    - percentage, in `font-medium`, with Left in `text-bias-left`
    - a bar: `h-1.5 rounded-full bg-background-secondary`, with a fill width of n% in the bias color (center uses `bg-ink-muted/40`)
  - Disclaimer paragraph: `mt-4 text-body-sm text-ink-muted`.
- **AI Summary**
  - Sub-line: `text-caption text-ink-muted` reading "Generated {analyzedAt} · N min read".
  - Bullets: `mt-4 list-disc pl-5 space-y-4 text-body text-ink`.
  - Footer: `mt-5 text-caption text-ink-muted` reading "AI summaries can make mistakes.", followed by the caption "Model: {model}".
- **Framing Notes**
  - The `framingNotes` text in `text-body text-ink`.
  - Then an eyebrow "Loaded terms", followed by a wrap of `Chip size="sm"` (no plus) items, one per term. When the list is empty, show "No loaded terms detected." in muted text.

**Subscribe CTA**

- Full width below the grid: `mt-12 rounded-lg border border-border bg-surface p-6 md:p-8`, `flex flex-col gap-4 md:flex-row md:items-center md:justify-between`.
- Content: `<h2>` `text-h3` "Stay Informed. Stay Balanced.", then `text-body text-ink-muted` "Get the top stories and bias analysis delivered to your inbox.", then a primary `Subscribe` link button (`px-8`) to `/subscribe`.
- The page then has a bottom margin before the footer.

**Responsiveness**

- 375px: single column, title `text-h2`-sized via `text-h2 md:text-h1`, byline wraps, related list is 1 column, no horizontal scroll.
- ≥1024px: two columns.

**Skeleton**

- A grey title bar, image block, and paragraph bars, plus three sidebar card blocks, using `animate-pulse bg-background-secondary`.

### Data functions (`lib/articles/detail.ts`)

- `getArticleDetail(id: string): Promise<ArticleDetail | null>`
- `getRelatedArticles(articleId: string): Promise<RelatedArticle[]>`: max 5. Returns `[]` when the current article has no embedding. The caller also hides the section.
- `getArticleIds(): Promise<string[]>`, used for `generateStaticParams`.
- Each function has a doc comment with the future Supabase contract:
  - analyzed articles only, joined with `sources` and `article_analyses`
  - related articles by `embedding <=> current` cosine distance, `embedding IS NOT NULL`, excluding the current id, limit 5
  - joined-table conditions filtered in JS per the AGENTS.md gotcha

### Mock content

- Give every mock ID body text (5–7 paragraphs, enough for 3–6 min read), a 3–5 line summary, framing notes, 2–5 loaded terms (one article with none), a disclaimer, `model: "gpt-4.1-mini"`, and `analyzedAt`.
- One article has `hasEmbedding: false`.
- Write fresh, generic paragraphs per article topic. Keep them fictional and neutral, with no real people, outlets, or quotes.

## Security requirements

- Server components read only from data functions. No secrets, env vars, scraping, or model calls.
- Body text renders as text nodes; never `dangerouslySetInnerHTML`.
- The external original link uses `rel="noopener noreferrer"`.
- The Share button uses only `navigator.share`/`navigator.clipboard`, and sends no data anywhere else.
- No email collection (decision 5).

## Acceptance criteria

- Every home card click opens `/articles/mock-NN` and renders the details page. An unknown id (`/articles/nope`) shows the not-found UI with a 404 status.
- The page shows title, source, date, image, framing meter, confidence, sentiment label and score, summary, framing notes, loaded terms, disclaimer, and model. Framing is labeled "AI-estimated" in the meter card and the sidebar.
- Related Stories shows ≤5 items, links work, and the section is absent for the `hasEmbedding: false` article.
- Share works: on desktop Chrome it copies the URL and shows "Link copied".
- Layout matches the mock: two columns on desktop with the sidebar card order Bias Analysis → AI Summary → Framing Notes, stacked on mobile.
- `/` and `/design-system` are unchanged.
- `npm run typecheck`, `npm run lint`, and `npm run build` pass, and the build lists `/articles/[id]` with prerendered mock IDs.

## Checks to run

```bash
npm run typecheck
npm run lint
npm run build
```

## Manual test steps

1. Run `npm run dev` and open `http://localhost:3000/`.
2. Click the first card to open `/articles/mock-01`. Compare it with the mock: header, byline row, hero image and credit, Bias Distribution card, body, sidebar cards, Related Stories, the Subscribe CTA, and the footer.
3. Click **Share**. It shows "Link copied" (or the OS share sheet on mobile). Paste to confirm the URL.
4. Click a related story. It navigates to that article.
5. Open the mock article with `hasEmbedding: false` (its ID is noted in the implementation summary). There is no Related Stories section.
6. Open `http://localhost:3000/articles/nope`. The not-found page appears.
7. Resize to 375px. Everything stacks, with no horizontal scroll.

## Implementation notes (post-execution)

- **No loading skeleton.**
  - `page.tsx` awaits `params` at the top level. This is the documented `generateStaticParams` pattern, and it lets `notFound()` run before streaming.
  - A `<Suspense>`/`loading.tsx` skeleton would always stream first, so it was dropped. `article-detail-skeleton.tsx` was not created.
- **Unknown IDs return HTTP 200, not 404.**
  - With Cache Components and Partial Prerendering, an id not returned by `generateStaticParams` is served the static App Shell first. `/articles/nope` therefore renders the not-found UI with HTTP **200** plus `<meta name="robots" content="noindex">`, which is documented Next.js behavior after streaming starts.
  - Revisit when Supabase lands if a hard 404 status is required.
- **Read time.** Mock bodies are about 5 paragraphs, so read time is about 1–2 min rather than 3–6.
- **No related stories for `mock-09`.** `mock-09` has `hasEmbedding: false` and shows no Related Stories.
- **Typecheck order.** Run `npm run build` (or `npm run dev`) once before `npm run typecheck` after adding routes. `PageProps<"/articles/[id]">` depends on generated route types.
