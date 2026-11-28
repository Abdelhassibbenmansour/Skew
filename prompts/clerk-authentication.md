# Prompt: biasly Clerk authentication

## Goal

Add Clerk authentication to biasly:

- install `@clerk/nextjs` (current SDK, v7) and wire `<ClerkProvider>` into the root layout
- add a bare `clerkMiddleware()` in `proxy.ts` (Next.js 16 name for middleware)
- add hosted-component sign-in and sign-up pages at `/sign-in` and `/sign-up`
- replace the placeholder header **Login** link with real auth UI: a Login button when signed out, Clerk's `<UserButton />` when signed in
- protect the news details page (`/articles/[id]`) with `auth.protect()`; the home page stays public
- keep `.env.example` as the canonical env var list (AGENTS.md §21)

Clerk is for **reader accounts only**. Pipeline/action routes (§14–15) are protected by `BIASLY_ADMIN_SECRET` and `CRON_SECRET`, not Clerk. None of those routes exist yet, and this task does not add them.

## Skills read

- `AGENTS.md`: §1 (Clerk in scope), §2 (workflow), §5 (layers), §6 (no Supabase Auth), §15 (admin secret is separate from user auth), §21 (env table, security), §22 (checks)
- `.agents/skills/clerk/SKILL.md`: version detection. The project is new, so use the current SDK (`@clerk/nextjs` v7, latest `7.10.10`)
- `.claude/skills/clerk-nextjs-patterns/SKILL.md` and `references/middleware-strategies.md`:
  - keep `clerkMiddleware()` bare. **Do not use `createRouteMatcher`** (deprecated in v7)
  - call `await auth.protect()` in each protected page, and add a `loading.tsx` next to it
  - with `cacheComponents: true`, wrap server-rendered `<Show>` in `<Suspense>`: one boundary inside the header around both `signed-out` and `signed-in` blocks
  - wrap catch-all `<SignIn />` / `<SignUp />` pages in `<Suspense>` (they read `usePathname()`)
  - keep `<ClerkProvider>` and the static layout outside Suspense so they prerender
- `.claude/skills/clerk-nextjs-patterns/templates/nextjs-basic-auth/{proxy.ts,app/layout.tsx}`: reference matcher and layout shape
- `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`: `proxy.ts` at project root (same level as `app/`)
- `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`: session reads stream behind `<Suspense>`, and static content stays in the shell

## Existing code inspected

- `package.json`: Next 16.4.6, React 19.3.0, no Clerk installed
- `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`
- `.env.local`: already contains `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (values not read). `.env.example` does not exist, and `.gitignore` ignores `.env*`
- `app/layout.tsx`: Poppins font, `SiteHeader` + `children` + `SiteFooter`
- `components/layout/site-header.tsx`: server component. It has a placeholder `Link href="/sign-in"` styled `buttonVariants({ variant: "outline" })`, `px-6 md:px-8`, labelled "Login", next to the Subscribe link
- `components/ui/button.tsx`: `buttonVariants`, height `h-10`, `rounded-md`
- `app/articles/[id]/page.tsx`: async page with `generateStaticParams` + `generateMetadata`, mock data
- `app/globals.css`: tokens `--color-ink #0d0d0f`, `--color-ink-muted #6b7280`, `--color-border #e5e7eb`, `--color-bias-left #b42318`, `--radius-md 8px`, `--font-sans` (Poppins)

## Decisions and assumptions

Correct any of these before approving.

1. **What is protected:**
   - home `/` is public
   - `/articles/[id]` requires sign-in; signed-out visitors are redirected to `/sign-in` and returned to the article afterward
   - `generateMetadata` stays public (title/summary teaser only). The page body is gated
   - _Alternative:_ keep everything public and only add auth UI. Say so if you prefer that.
2. **Hosted Clerk components** (`<SignIn />`, `<SignUp />`, `<UserButton />`), no custom flows, styled through `appearance` to match the design tokens.
3. **Login button** uses `<SignInButton mode="redirect">` wrapping our existing styled `<button>`, so it goes to `/sign-in` (not a modal) and looks exactly like today's placeholder.
4. **No Clerk ↔ Supabase user sync or webhooks**: no user data is stored in Supabase yet. Supabase stays the app data store, and Clerk remains the only auth.
5. **Env vars:**
   - add the non-secret Clerk route config to `.env.local`: `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/`
   - existing key values are not touched or printed
   - create `.env.example` with every variable from the AGENTS.md §21 table, values empty
   - because `.gitignore` has `.env*`, add `!.env.example` so it can be committed
6. **Subscribe** link is untouched (still a placeholder).

## Files likely to change

- `package.json`, `package-lock.json`: add `@clerk/nextjs@^7`
- `proxy.ts` (new)
- `app/layout.tsx`: wrap body content in `<ClerkProvider>`
- `components/layout/site-header.tsx`: real auth controls
- `components/layout/header-auth.tsx` (new, small): the `<Suspense>` + `<Show>` block and its fallback
- `lib/clerk/appearance.ts` (new): shared `appearance` object
- `app/sign-in/[[...sign-in]]/page.tsx` (new)
- `app/sign-up/[[...sign-up]]/page.tsx` (new)
- `app/articles/[id]/page.tsx`: `await auth.protect()` first line of the page
- `app/articles/[id]/loading.tsx` (new): lightweight skeleton
- `.env.local` (append 4 public vars), `.env.example` (new), `.gitignore` (`!.env.example`)

## Implementation requirements

1. `npm install @clerk/nextjs@^7`.
2. `proxy.ts` at the project root, exactly the skill pattern:
   - `export default clerkMiddleware()`
   - matcher: the static-file exclusion regex + `'/(api|trpc)(.*)'`
   - no route matcher logic
3. `app/layout.tsx`:
   - `<ClerkProvider appearance={clerkAppearance}>` inside `<body>`, wrapping `SiteHeader`, `children`, and `SiteFooter`
   - keep existing `html`/`body` classes and metadata
4. `components/layout/header-auth.tsx` (server component):
   - a `<Suspense fallback={<AuthPlaceholder />}>` containing:
     - `<Show when="signed-out">`: `<SignInButton mode="redirect"><button className={cn(buttonVariants({ variant: "outline" }), "px-6 md:px-8")}>Login</button></SignInButton>`
     - `<Show when="signed-in">`: `<UserButton />`
   - the fallback is an invisible, `aria-hidden` box the size of the Login button (`h-10 w-[88px] md:w-[104px]`), to avoid layout shift
5. `site-header.tsx`: replace the placeholder Login `Link` (and its comment) with `<HeaderAuth />`. Everything else is unchanged.
6. `lib/clerk/appearance.ts`: export a typed `appearance`. Import the type from `@clerk/nextjs` if exported, otherwise `ComponentProps<typeof ClerkProvider>["appearance"]`. Values:
   - `variables`: `colorPrimary: "#0d0d0f"`, `colorText: "#0d0d0f"`, `colorTextSecondary: "#6b7280"`, `colorDanger: "#b42318"`, `borderRadius: "8px"`, `fontFamily: "var(--font-poppins), ui-sans-serif, system-ui, sans-serif"`
   - `elements`: `card` shadow matching `--shadow-md`, `formButtonPrimary` hover `#1f1f23`
   - read the installed v7 type definitions to confirm the variable names before writing (e.g. `colorForeground`/`colorMutedForeground` in newer versions). Use whichever the installed types accept.
7. Sign-in/up pages: synchronous default export rendering, centered on the page:

   ```tsx
   <main className="flex flex-1 items-center justify-center px-4 py-12 md:py-16">
     <Suspense>
       <SignIn />
     </Suspense>
   </main>
   ```

   - same for `<SignUp />`
   - `metadata` title `Sign in · biasly News` / `Create account · biasly News`
8. `app/articles/[id]/page.tsx`:
   - add `await auth.protect()` as the first statement of `ArticlePage`, before params/data loading
   - keep `generateStaticParams` and `generateMetadata`
   - if `next build` rejects the combination of `generateStaticParams` and a request-time auth read under Cache Components, keep the auth check and adjust minimally per the Next docs/build error, and report what changed
9. `app/articles/[id]/loading.tsx`: a simple skeleton using existing tokens (`bg-background-secondary`, `rounded-md`, `animate-pulse`): a title bar, a 16:9 image block, a few text lines, inside `Container`.
10. `.env.example`: every variable in the AGENTS.md §21 table, each with an empty value and a one-line comment. `CRON_SECRET` is listed only as a comment noting that Vercel injects it, and is not in `.env.local`.

## Security requirements

- `CLERK_SECRET_KEY` is used only by server code (Clerk reads it automatically). Never import or reference it in client components.
- Never print, log, or commit `.env.local` values.
- Protection lives in the page (`auth.protect()`), not in `proxy.ts`. The proxy only makes the session available.
- Clerk does **not** replace `x-biasly-admin-secret` / `CRON_SECRET` for pipeline routes.
- No Supabase Auth.

## UI expectations

- **Header, signed out:** identical to today: the Subscribe (primary, hidden < `sm`) and Login (outline) buttons, the same height, padding, and gap-3 spacing.
- **Header, signed in:** the Login button is replaced by Clerk's avatar `UserButton` (default ~28px avatar), vertically centred in the 64/80px header row. Subscribe still shows.
- **No layout shift** while the auth state streams in (placeholder box).
- **Sign-in/up pages:** the Clerk card is centered between header and footer, using the Poppins font, ink-black primary button, 8px radius, and the muted grey secondary text. It works from 320px wide upward.
- **Article loading skeleton:** neutral grey pulse blocks, matching the page's content width.

## Acceptance criteria

- `@clerk/nextjs` v7 is installed. `proxy.ts` exists with bare `clerkMiddleware()` and the full matcher.
- Signed out: the home page loads normally and the header shows "Login". Clicking Login goes to `/sign-in`.
- Signed out: opening `/articles/mock-01` redirects to `/sign-in`. After signing in, the user returns to `/articles/mock-01`.
- Signing up at `/sign-up` works and lands on `/` (or the redirect target).
- Signed in: the header shows the `UserButton`. Its menu offers Manage account and Sign out. Sign out returns to a signed-out header.
- Signed in: `/articles/[id]` renders the full article as before.
- `.env.example` lists all §21 variables with no values and is not ignored by git.
- `npm run typecheck`, `npm run lint`, `npm run build` all pass.

## Checks to run

- `npm run typecheck`
- `npm run lint`
- `npm run build`: routes, config, and a new `proxy.ts` changed. If prerender errors appear, use `npx next build --debug-prerender` to list them.

## Manual test steps (to share after implementation)

1. Confirm `.env.local` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from Clerk Dashboard → API Keys, plus the 4 `NEXT_PUBLIC_CLERK_*_URL` vars.
2. `npm run dev`, then open `http://localhost:3000`. The header shows Subscribe + Login.
3. Click any news card. You are redirected to `/sign-in?redirect_url=...`.
4. Choose "Sign up", create an account (email code or a social provider enabled in the Clerk Dashboard), and you are returned to the article.
5. Check the header shows your avatar. Open it, then check Manage account opens and Sign out works.
6. Signed out again, visit `http://localhost:3000/sign-up` directly and confirm the page renders.
7. Resize to ~375px: the header stays on one line, and the sign-in card fits without horizontal scroll.
