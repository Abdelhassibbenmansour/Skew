# Prompt: biasly home page UI

## Goal

Replace the create-next-app starter at `/` with the biasly home page from the attached "Top News" mock. That means a site header, a "Top News" heading, a responsive 3-column grid of news cards (image, meta, title, AI-estimated framing meter, analysis meta), and a dark footer. It is built only from the design-system primitives already in place.

Data comes from **typed mock data** behind a single `getHomeArticles()` function. A later Supabase task replaces only that function's body with a real query over analyzed articles. The UI must not change when that happens.

## Skills read

- `AGENTS.md`: sections 1, 5, 7, 19 (card requirements), 21, 22
- `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md` (`fill`, `sizes`, `unoptimized`)
- `node_modules/next/dist/docs/01-app/01-getting-started/08-caching.md` (Cache Components: no `Date.now()` during prerender; Suspense for uncached data)
- `prompts/design-system.md` (tokens and primitives)
- `clerk` and `supabase` are not used yet. The Login control is a placeholder link to `/sign-in`, and data is mocked.

## Existing code inspected

- `app/page.tsx`: the starter page, to be replaced
- `app/layout.tsx`: Poppins, metadata. `next.config.ts`: `cacheComponents: true`, no image `remotePatterns`.
- Design-system primitives:
  - `components/ui/{button,chip,bias-meter,card,container}.tsx`
  - `components/brand/logo.tsx`
  - `components/layout/site-footer.tsx`
  - `lib/utils.ts`
- There is no Supabase client, schema, or Clerk setup yet.

## Decisions and assumptions (confirmed with user)

1. **Mock data now.** `lib/articles/home.ts` exports `async function getHomeArticles(): Promise<HomeArticle[]>`, which returns local mock items. The `HomeArticle` view model mirrors the future `articles` + `sources` + `article_analyses` join, so the Supabase swap is a body-only change.
2. **Visual match, in-scope only.** Keep the layout pixel-close and build only in-scope elements:
   - **Kept:** logo, a "Home" nav item (active underline), a Login button linking to `/sign-in` (placeholder until Clerk), "Top News", the card grid, and a simplified footer.
   - **Dropped:** the top utility bar (Browser Extension / theme / date / location / edition), footer Company / Help / Connect columns, and "N sources".
   - **Added in revision 2 (user request):** the hamburger menu before the logo, For You (with red dot) / Local / Blindspot nav links next to Home, and the topic chip bar below the navbar. See "Header revision 2" below.
3. **Card content follows AGENTS.md §19, not the mock's "N sources".**
   - Meta line: `Source name · published date`.
   - Under the meter: a row with the AI-estimated framing label, the sentiment label, and confidence (when not null).
4. **Absolute dates.** Published dates use `Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })`, for example "Jun 1, 2026". The mock's relative "2h ago" would need `Date.now()`, which breaks static prerendering under Cache Components and would go stale in cached output.
5. **Images.**
   - `next/image` with `fill`, `sizes`, and `unoptimized`. Article images will come from arbitrary scraped publisher hosts, so this avoids an open `remotePatterns` wildcard and an optimization proxy for third-party images.
   - Mock items use local SVG placeholders in `public/placeholders/`: abstract gradients, no real people or brands.
6. **Mock content is fictional.** Headlines are invented, and source names are clearly fictional (e.g. "Northwind Post", "Harbor Times"). Real outlets and real people must not be attributed to invented stories.
7. **Suspense boundary.** The grid renders inside `<Suspense>` with a skeleton fallback. When `getHomeArticles()` becomes an uncached Supabase read, the page stays valid under Cache Components with no structural change.
8. **Card links.** Each card links to `/articles/[id]`. That route arrives in the news-details task, so it will 404 until then.
9. **BiasMeter compact labels.** A small enhancement: when a segment is narrower than 25%, it shows a short label (`L 20%`, `C 18%`, `R 12%`), as the mock does with "L 20%". Wider segments keep the full labels. Segments under 12% stay label-less, which is the current behavior. The aria-label is unchanged.
10. **Footer.** `SiteFooter` is updated to the homepage mock's structure: logo plus tagline on top, then a divider and "© 2026 biasly News. All rights reserved." Columns are dropped. The `/design-system` page picks this up automatically.

## Files likely to change

- `app/page.tsx`: replaced with the home page
- `app/layout.tsx`: add `SiteHeader` and `SiteFooter` as the app shell
- `app/design-system/page.tsx`: remove its own `<SiteFooter />` (the layout now provides it)
- `components/layout/site-header.tsx` (new; revision 2 adds the hamburger, extra links, and chip bar)
- `components/layout/main-menu.tsx` (new, revision 2): client hamburger plus dropdown
- `components/layout/topic-bar.tsx` (new, revision 2)
- `components/layout/nav-link.tsx`: add the indicator dot
- `components/ui/chip.tsx`: `size` prop
- `lib/navigation.ts` (new, revision 2)
- `components/layout/site-footer.tsx`: updated
- `components/articles/news-card.tsx` (new)
- `components/articles/news-grid.tsx` (new): grid plus empty state
- `components/articles/news-grid-skeleton.tsx` (new)
- `components/ui/bias-meter.tsx`: compact labels
- `lib/articles/types.ts` (new): `HomeArticle`, `SentimentLabel`, `BiasLabel`
- `lib/articles/home.ts` (new): `getHomeArticles()`
- `lib/articles/mock-home-articles.ts` (new): typed mock data
- `lib/format.ts` (new): `formatPublishedDate()`, `formatConfidence()`, `formatLabel()`
- `public/placeholders/news-{1..6}.svg` (new)

## Implementation requirements

### Types (`lib/articles/types.ts`)

```ts
export type SentimentLabel = "positive" | "neutral" | "negative";
export type BiasLabel = "left" | "center" | "right" | "mixed" | "unclear";

export type HomeArticle = {
  id: string;
  title: string;
  imageUrl: string;
  publishedAt: string; // ISO 8601
  source: { name: string; logoUrl: string | null };
  analysis: {
    sentimentLabel: SentimentLabel;
    biasLabel: BiasLabel;
    leftPercentage: number;
    centerPercentage: number;
    rightPercentage: number;
    confidence: number | null; // 0–1
  };
};
```

### Data (`lib/articles/home.ts`)

- `getHomeArticles()` returns the mock list sorted by `publishedAt` descending.
- A comment documents the future Supabase contract: return analyzed articles only, newest first.
- Use 12 mock items. Each has percentages that sum to 100, a mix of bias and sentiment labels, at least one `confidence: null`, and at least one segment under 25% so compact labels show.

### Layout and visual interpretation

**Page background**

- `bg-surface` (#F6F6F6), like the mock's light grey canvas. Cards are white.

**Header (`SiteHeader`)**

- White, with `border-b border-border`. Height 80px (`h-20`), inside `Container`.
- Left: `Logo size="md"` linking to `/` with `aria-label="biasly News home"`, followed by a nav with a `gap-8`/`ml-10` offset.
- Nav: a "Home" link in `text-body font-medium`. Its active state is a 2px `bg-ink` underline bar flush with the header's bottom border, as in the mock.
- Right: `Button variant="outline"` styled as a link to `/sign-in` with the text "Login", `h-10 px-6`.
- Mobile: the logo shrinks to `sm`, the header height to `h-16`, and the nav stays visible (there's only one item). Superseded by revision 2 below.

**Header revision 2 (user request: match the mock's navbar)**

- **Config:** nav links and topics live in `lib/navigation.ts`:
  - `mainNavLinks`: Home `/`, For You `/for-you` (with `hasIndicator: true`), Local `/local`, Blindspot `/blindspot`
  - `topicChips`: World Cup, IPL, Social Media, Business & Markets, Health & Medicine, Soccer, Artificial Intelligence, Arsenal FC, Extreme Weather and Disasters
- **Hamburger:** a Lucide `Menu` icon (24px) before the logo, inside a 40×40 `rounded-md` button with `hover:bg-surface`.
  - It's a small client component (`MainMenu`) that toggles a dropdown panel under the header listing all nav links.
  - Accessibility: `aria-expanded`, `aria-controls`, and the label "Open menu" / "Close menu".
  - The panel closes on Escape, link click, and outside click.
  - The panel is `bg-white border-b border-border shadow-md` at full width, with the links in a `Container`. Each link is `py-3 text-body font-medium`, divided by `border-divider`.
- **Nav links:** Home, For You, Local, Blindspot sit next to the logo with `gap-8`, in `text-body font-medium`.
  - Inactive links are `text-ink`; the mock shows all links dark.
  - The active link gets a 2px `bg-ink` underline flush with the header's bottom border.
  - "For You" has a 6px `bg-bias-left` dot at its top-right.
  - The links are hidden below `md`, where they're reachable from the hamburger panel.
- **Subscribe and Login (right side):**
  - Subscribe: a primary (black) button linking to the placeholder `/subscribe`, placed left of Login as in the mock. It's hidden below `sm` so the 375px header doesn't overflow.
  - Login: an outline button linking to `/sign-in`.
  - Layout: the two sit in a `flex gap-3` group, each with `px-6 md:px-8`.
- **Topic chip bar:** a second header row below the navbar: `border-b border-border bg-white`, inside `Container`, with `py-3`.
  - A single horizontal row of `Chip size="sm" showPlus` items (`h-7 px-2.5 text-caption font-medium`, `gap-2`).
  - It scrolls horizontally with `overflow-x-auto` and a hidden scrollbar, with white fade gradients at the left and right edges like the mock's clipped edges.
  - The chips are **static display only** (non-interactive `<span>`s, `aria-hidden` not needed). There is no topic data or filtering yet; categories don't exist in the data model.
  - It carries the label `aria-label="Topics"`.
- **Placeholder routes:** `/for-you`, `/local`, `/blindspot`, `/subscribe` and `/sign-in` don't exist yet and will 404. They're placeholders for future features.
- **Chip:** gets `size?: "sm" | "md"`, with `md` as the default so existing usage is unchanged.

**Main**

- `Container`, `py-10 md:py-12`.
- `<h1>` "Top News" uses `text-h1` with `mb-6`.

**Grid**

- 1 column below `md`, 2 from `md`, 3 from `lg`, with `gap-6` (24px gutter).

**`NewsCard`**

- Vertical layout. It's a `Link` wrapping the whole card, with `group`. The card shell is `bg-white border border-border rounded-lg overflow-hidden shadow-sm`, rising to `shadow-md` on hover with a transition.
- Focus-visible ring: `ring-2 ring-bias-right/40`.
- **Image:** `aspect-[16/9]` with `relative bg-background-secondary`; `Image fill sizes="(min-width:1024px) 400px, (min-width:768px) 50vw, 100vw" className="object-cover"`. The `alt` is the article title.
- **Info icon:**
  - Top-right at `top-3 right-3`. Lucide `Info` at 20px, white, on a `bg-ink/40` circle with `p-0.5` and `rounded-full`.
  - It has `title` and `aria-label` "Framing percentages are AI-estimated, not objective truth."
  - It's decorative inside the link, so it carries no interaction.
- **Body:** `p-4 flex flex-col gap-3 flex-1`.
  - Meta: `CardMeta items={[source.name, formattedDate]}`, using `text-body-sm`.
  - Title: `text-h3`, `line-clamp-3`, turning `group-hover:underline` with `underline-offset-2`.
  - Meter: `BiasMeter size="sm"`, pushed to the bottom with `mt-auto` so the meters line up across a row.
  - Analysis row: `flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-ink-muted`, with three items:
    - `Framing: <strong class="text-ink font-medium">Right</strong>`
    - `Sentiment: Neutral`
    - `Confidence: 72%`, hidden when null
  - Under the row, a caption "AI-estimated" sits in `text-caption`, or as a prefix ("AI-estimated framing") to make §19's wording explicit. Use `sr-only` + `title` if it crowds the layout. The meter's aria-label already says "AI-estimated framing".
- Cards in a row are equal height (`h-full`, flex column).

**Empty state**

- When `getHomeArticles()` returns `[]`, show a centered `rounded-lg border border-dashed border-border bg-white p-10` box with the heading "No analyzed articles yet" (`text-h4`) and the line "Articles appear here once they've been scraped and analyzed." (`text-body text-ink-muted`).

**Skeleton**

- Six placeholder cards at the same dimensions: a grey image block and grey bars, using `animate-pulse bg-background-secondary`.

**Footer (`SiteFooter`)**

- `bg-ink text-white`, `Container py-10`.
- Top: a light Logo at `sm`, with the tagline "Balanced news coverage, powered by AI." beneath it in `text-body-sm text-white/70`.
- Bottom: `mt-8 border-t border-white/10 pt-6`, with `text-caption text-white/60` "© 2026 biasly News. All rights reserved."

**Responsiveness**

- 375px: one column, no horizontal scroll, header fits.
- 768px: two columns.
- 1024px and up: three columns, with content capped at 1280px and 24px margins.

**Typography and colors**

- Tokens only (`text-h1`, `text-h3`, `text-body-sm`, `text-ink`, `text-ink-muted`, `bias-*`). No arbitrary hex values.

### BiasMeter change

- Add a compact-label rule: width ≥ 25% shows `Left n%`; 12–25% shows `L n%`; under 12% shows nothing. Keep the existing API.

## Security requirements

- UI and server components only. No secrets, env vars, client-side data fetching, scraping, or AI calls.
- No external image hosts in mock data. `unoptimized` avoids running the image optimizer as a proxy for arbitrary hosts later.
- The UI only reads from `getHomeArticles()`, keeping the AGENTS.md §5 boundary.

## Acceptance criteria

- `/` renders the header, "Top News", 12 cards in a 3/2/1-column responsive grid, and the footer. It is statically prerendered.
- Each card shows: image, source, published date, title, a three-segment meter with correct proportions, framing label, sentiment label, and confidence (when present). The page indicates the framing is AI-estimated.
- Compact meter labels appear for segments under 25%.
- Cards link to `/articles/{id}`.
- No real people, brands, or outlets appear in the mock content or images.
- `/design-system` still renders, with the layout-provided footer and no duplicate.
- `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## Checks to run

```bash
npm run typecheck
npm run lint
npm run build
```

## Manual test steps

1. Run `npm run dev` and open `http://localhost:3000/`.
2. Compare against the mock:
   - the header with the logo, the Home underline, and Login on the right
   - "Top News"
   - the 3-column card grid with images on top, meters aligned at the same height across each row, and the dark footer
3. Hover a card. The shadow deepens and the title underlines.
4. Find a card with a small segment. The meter shows `L 18%`-style compact labels.
5. Resize to 768px (2 columns) and to 375px (1 column, no horizontal scroll).
6. Click a card. It navigates to `/articles/<id>`, which is expected to 404 until the details page task.
7. Temporarily make `getHomeArticles()` return `[]`. The empty state appears. Revert afterwards.
8. Open `/design-system`. There is exactly one footer.
