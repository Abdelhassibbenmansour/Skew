# Prompt: biasly design system

## Goal

Implement the biasly design system from the attached UI reference sheet ("Design System v1.0"). That means global design tokens (colors, typography, spacing, grid, shadows, radius), the Poppins font, and a small set of reusable UI primitives (logo, buttons, chips, bias meter, card shell, icons, container, footer). Later features (home page news cards, details page, auth UI) build on these instead of using ad-hoc styles.

No data fetching, no Supabase/Clerk/Oxylabs/AI work in this task.

## Skills read

- `AGENTS.md` (workflow, tech stack, architecture, UI rules)
- `node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md` (`next/font/google`, CSS variable fonts)
- `node_modules/next/dist/docs/01-app/01-getting-started/11-css.md` (Tailwind CSS, global CSS)
- None of `clerk`, `supabase`, `oxylabs-web-scraper`, `ai-sdk` apply to this task.

## Existing code inspected

- `package.json`: Next 16.4.6, React 19.3, Tailwind 4.3.3 via `@tailwindcss/turbopack`. No `typecheck` script. No shadcn, `clsx`, `tailwind-merge`, `cva`, or icon library.
- `next.config.ts`: Tailwind wired through a Turbopack CSS loader rule, plus `cacheComponents: true` and `partialPrefetching: true`.
- `app/globals.css`: create-next-app defaults (Geist variables, dark-mode media query, Arial body font).
- `app/layout.tsx`: loads Geist and Geist Mono, with the default metadata.
- `app/page.tsx`: create-next-app starter.
- `components/`, `lib/`: do not exist yet.

## Decisions and assumptions

1. **Tailwind v4 CSS-first tokens.** All tokens live in `app/globals.css` under `@theme`. There is no `tailwind.config`. Tokens produce utilities such as `text-ink`, `bg-surface`, `bg-bias-left`, `shadow-md`, `rounded-lg`, `text-h1`.
2. **Light theme only.** The reference has no dark mode, so the `prefers-color-scheme: dark` block is removed.
3. **Poppins replaces Geist.** It loads through `next/font/google` with weights 400/500/600/700 and is exposed as `--font-poppins`, which maps to `--font-sans`. Geist Mono is dropped because the reference doesn't use it.
4. **shadcn/ui conventions, no CLI init.** Primitives are written by hand in `components/ui/` using the shadcn pattern (`cn()` helper + `class-variance-authority` variants), so later `npx shadcn add` components fit in. A minimal `components.json` is added so the shadcn CLI works later with `@/components/ui` and `@/lib/utils` aliases.
5. **Icons use `lucide-react`.** The reference is "Line style · 2px stroke · Rounded caps", which is exactly Lucide's default. Icons shown: Menu, Search, Bookmark, Clock, Info, Share, ExternalLink, Calendar, ChartNoAxesCombined (bar/trend chart), Tag, User, Bell, SlidersHorizontal, CircleCheck, Ellipsis.
6. **Spacing is the 4px base unit.** Tailwind v4's default `--spacing: 0.25rem` already equals 4px. The scale 4/8/16/24/32/40/64 maps to `1/2/4/6/8/10/16`, so no override is needed.
7. **The bias meter uses real proportions.** The reference card example shows "Left 25% / Center 50% / Right 49%", which is a typo (it sums to 124). The component sizes segments by the actual percentages and expects them to sum to 100. If they don't, it normalizes them for width only and shows the provided numbers as labels.
8. **A preview page at `/design-system`.** It's a static showcase that mirrors the reference sheet so the result can be checked visually. It uses `robots: { index: false }`. It's the only page added. The real home page news card is **not** built here. It belongs to the home page task and will compose these primitives.
9. **`typecheck` script.** Add `"typecheck": "tsc --noEmit"` to `package.json`, because AGENTS.md section 22 requires it.

## Files likely to change

- `package.json`: add deps `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, and the `typecheck` script
- `app/globals.css`: tokens, base layer, typography utilities
- `app/layout.tsx`: Poppins, metadata (`title: "biasly News"`, description "Balanced news coverage, powered by AI.")
- `components.json` (new)
- `lib/utils.ts` (new): `cn()`
- `components/ui/button.tsx` (new)
- `components/ui/chip.tsx` (new)
- `components/ui/card.tsx` (new): `Card`, `CardMedia`, `CardContent`, `CardMeta`, `CardTitle`, `CardDescription`, `CardFooter`
- `components/ui/bias-meter.tsx` (new)
- `components/ui/container.tsx` (new)
- `components/brand/logo.tsx` (new)
- `components/layout/site-footer.tsx` (new)
- `app/design-system/page.tsx` (new)

## Implementation requirements

### Color tokens (exact hex)

| Token | Hex | Tailwind name |
| --- | --- | --- |
| Text primary | `#0D0D0F` | `ink` |
| Text secondary | `#6B7280` | `ink-muted` |
| Surface | `#F6F6F6` | `surface` |
| Left bias | `#B42318` | `bias-left` |
| Center | `#E5E7EB` | `bias-center` |
| Right bias | `#1D4ED8` | `bias-right` |
| BG primary | `#FFFFFF` | `bg-primary` → `background` |
| BG secondary | `#F0F0F0` | `background-secondary` |
| Border | `#E5E7EB` | `border` |
| Divider | `#E5E7EB` | `divider` |

Additional derived tokens, kept minimal:

- `ink-hover` `#1F1F23` for the primary button hover
- `disabled` `#E5E7EB` background with `#9CA3AF` text
- `link` uses `bias-right` (`#1D4ED8`) for the text-button hover, matching the reference

Body: `bg-background text-ink font-sans antialiased`.

### Typography (Poppins)

Typography utilities are defined as `@utility` or `--text-*` tokens with paired line-height and weight:

| Style | Use | Size | Weight | Line height |
| --- | --- | --- | --- | --- |
| `text-h1` | Page / screen title | 32px | 700 | 1.2 |
| `text-h2` | Section title | 24px | 600 | 1.3 |
| `text-h3` | Card / module title | 20px | 600 | 1.3 |
| `text-h4` | Subheading | 16px | 500 | 1.4 |
| `text-body-lg` | Important content | 16px | 400 | 1.6 |
| `text-body` | Body text | 14px | 400 | 1.6 |
| `text-body-sm` | Supporting text | 13px | 400 | 1.6 |
| `text-caption` | Labels, meta text | 11px | 400 | 1.4 |

Base layer: `h1`–`h4` get the matching styles by default. Headings get slight negative tracking (`-0.01em`) to match the tight wordmark and title look.

### Shadows and radius

- `--shadow-sm: 0 1px 2px rgba(0,0,0,0.05)`
- `--shadow-md: 0 4px 12px rgba(0,0,0,0.08)`
- `--shadow-lg: 0 12px 24px rgba(0,0,0,0.12)`
- `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`, `--radius-full: 9999px`

These override Tailwind's defaults so `rounded-sm/md/lg/full` and `shadow-sm/md/lg` produce the design values.

### Grid

- `Container`: `max-w-[1280px]`, horizontal padding 24px (`px-6`), centered.
- 12-column grid with a 24px gutter: `grid grid-cols-12 gap-6` (documented in the showcase; no custom utility needed).

### Components

**Button** (`cva`, with `asChild` not required; renders `<button>`, forwards props):

- `variant: primary` uses `bg-ink text-white`, hover `bg-ink-hover`
- `variant: secondary` uses `bg-white text-ink border border-border`, hover `bg-surface`
- `variant: outline` uses `bg-white text-ink border border-border` with a stronger border on hover (`border-ink/30`)
- `variant: text` uses `bg-transparent text-ink` with no padding emphasis, hover `text-bias-right`
- `disabled` uses `bg-disabled text-disabled-foreground border-transparent cursor-not-allowed` for primary/secondary/outline; text buttons just get the disabled text color
- `size: sm` is h-8 px-3 `text-body-sm`; `size: md` (default) is h-10 px-4 `text-body`
- font-weight 500, `rounded-md`, `focus-visible:ring-2 ring-bias-right/40 ring-offset-2`, 150ms color transitions

**Chip** (category):

- `bg-background-secondary text-ink rounded-md h-8 px-3 gap-2 text-body-sm font-medium`, with an optional trailing `Plus` icon (16px)
- Hover darkens to `bg-bias-center`
- Renders `<button type="button">` when `onClick` is passed, otherwise `<span>`

**BiasMeter**:

- Props: `left`, `center`, `right` (numbers 0–100), `showScale?: boolean`, `size?: "sm" | "md"`, `className`
- Renders one horizontal bar of three flex segments whose widths follow the percentages
- Left segment: `bg-bias-left text-white`, label `Left {n}%`
- Center segment: `bg-bias-center text-ink`, label `Center {n}%`
- Right segment: `bg-bias-right text-white`, label `Right {n}%`
- Labels are centered, `text-body-sm font-medium` (md) or `text-caption font-medium` (sm), and truncated. If a segment is under about 12% wide, its label is hidden but stays in the accessible text.
- Height is 24px (md) or 20px (sm). The outer bar is `rounded-sm overflow-hidden`, with no gaps between segments.
- With `showScale`, a `0% / 50% / 100%` caption row in `text-caption text-ink-muted` appears underneath
- Accessibility: `role="img"` with `aria-label="AI-estimated framing: Left n%, Center n%, Right n%"`
- Server component (no client JS)

**Card**:

- `Card` is `bg-white border border-border rounded-lg shadow-sm`, with `p-4`
- Horizontal layout `md:flex-row`, stacked on mobile
- `CardMedia` is an image wrapper with `rounded-md overflow-hidden`, aspect about 4/3 (`md:w-[44%]`), and an optional top-right overlay slot (the Info icon in the reference)
- `CardMeta` is `text-body-sm font-medium text-ink`, with items separated by a `•` dot in `text-ink-muted`
- `CardTitle` is `text-h3`, clamped to 2 lines
- `CardDescription` is `text-body text-ink-muted`, clamped to 2 lines
- `CardFooter` is a row with `gap-6` of icon+text items, `text-body-sm text-ink-muted`, with 18px icons

**Logo**:

- The wordmark "biasly" is Poppins 700 with tight tracking (`-0.04em`). "News" sits underneath, right-aligned, in Poppins 600 `text-ink-muted` at about 40% of the wordmark size.
- Props: `size: "sm" | "md" | "lg"`, `tone: "dark" | "light"` (light = white wordmark, light grey "News", for the footer)
- Accessible name: "biasly News"

**SiteFooter**:

- Full-width dark band `bg-ink text-white`, inside a `Container` with `py-8`
- Left: the light Logo plus the tagline "Balanced news coverage, powered by AI." in `text-body-sm text-white/80`
- Right: "Stay consistent. Stay unbiased." in `text-body-sm`
- Stacks vertically on mobile
- Not yet added to the root layout; the home page task decides app-shell placement. Used on `/design-system`.

### `/design-system` showcase page

A static server component that mirrors the reference sheet's sections and layout. Sections: Brand, Colors, Typography, UI Elements (buttons table, chips, bias meter), Icons, Card Example, Spacing, Grid, Shadows, Border Radius, and the footer.

- **Panels:** `bg-surface border border-border rounded-lg p-6`. Each panel title is uppercase `text-body font-semibold`, followed by a `border-b border-divider` rule. The grid of panels is responsive: 1 column on mobile, 2 at `md`, and the reference's 3-up arrangement at `xl`.
- **Card example:** uses `/public` placeholder imagery. It must not use a real person's photo; use a neutral gradient or SVG placeholder inside `CardMedia`. Example values: meta "Politics • United States", title "Sample headline about a policy proposal and its terms", summary text, BiasMeter `25/50/25`, footer "2h ago" with Clock and "12 min read" with Bookmark.
- **Static rendering:** no client components unless needed. `cacheComponents` is on, so the page must stay fully static (no dynamic APIs).

## Visual interpretation (pixel expectations)

- The overall aesthetic is clean editorial and near-monochrome. Color appears only in the bias left/right accents.
- Panels are light grey surfaces with hairline borders and 12px corners. There are no heavy shadows except the card example (`shadow-sm`).
- Buttons have 8px corners at about 40px height, medium weight label, and black primary. Hover darkens only slightly.
- Chips are flat light grey with no border and a trailing plus.
- The bias meter is a flat, sharp-ish bar with a 4px radius, white text on red/blue, and dark text on grey center.
- The card: image on the left at about 44% of the width with 8px radius; on the right, meta, then bold 20px title, then a muted 14px summary, then the bias meter with about 16px spacing above, then the footer row with icons.
- Spacing stays on the 4px scale; no arbitrary values except documented sizes (1280px container, 11/13px type).
- Responsiveness: at 375px everything stacks with no horizontal scroll. At ≥768px the card goes horizontal. At ≥1280px the content width caps at 1280px with 24px side margins.

## Security requirements

- UI only. No env vars, secrets, data fetching, or server actions.
- No external image hosts. Placeholders are local or CSS-only.
- The showcase page is excluded from indexing (`robots: { index: false, follow: false }`).

## Acceptance criteria

- `npm run typecheck` and `npm run lint` pass. `npm run build` passes, because config and layout change.
- Poppins renders site-wide, with no Geist or Arial fallback visible.
- Every token in the tables above exists in `app/globals.css` with exact hex and px values, and is usable as a Tailwind utility.
- `/design-system` visually matches the reference sections: colors, type scale, button states (default, hover, outline, disabled), chips, bias meter, icons, card, spacing, grid, shadows, radius, and footer.
- `BiasMeter` widths follow its props. `25/50/25` renders segments at 25%, 50%, and 25%.
- No horizontal overflow at 375px width.
- No dark-mode styles remain.
- The starter `app/page.tsx` is left as-is; the home page task replaces it.

## Checks to run

```bash
npm install lucide-react clsx tailwind-merge class-variance-authority
npm run typecheck
npm run lint
npm run build
```

## Manual test steps (after implementation)

1. Run `npm run dev`.
2. Open `http://localhost:3000/design-system`.
3. Compare each panel against the reference image: colors and hex labels, Poppins type scale, button states (hover the Primary and Text buttons), chips, the bias meter `25 / 50 / 25` with its scale, the icon grid, the card example, spacing squares, the grid diagram, shadows, radius, and the dark footer.
4. In DevTools, switch to a 375px mobile viewport. Panels and the card should stack, with no horizontal scroll.
5. Inspect the bias meter. It should have `role="img"` with an "AI-estimated framing" aria-label.
6. Confirm in DevTools → Computed that `font-family` resolves to Poppins.
