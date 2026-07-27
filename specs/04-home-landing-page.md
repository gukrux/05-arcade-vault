# SPEC 04 — Home landing page

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-07-26
> **Objective:** Turn `/` into the ARCADE VAULT landing page from
> `references/templates/home-about/home.jsx` and move the game library to
> `/biblioteca`.

## Why this spec exists

SPEC 01 shipped five screens but no landing page. The root route renders the
library directly, so a visitor who has never seen the portal gets a grid of
eight cards with no context: no value proposition, no explanation that the
games are free, no entry point other than picking a game at random.

The prototype folder `references/templates/home-about/` already answers this.
It contains a complete Home page and the CSS it needs, written against the same
design tokens the app already uses. Nothing has to be invented — only ported to
the App Router and to the existing `app/styles/` split.

Moving the library is the cost of the change. Eight internal links currently
point at `/` meaning "the library", and `Nav.tsx` hardcodes `pathname === "/"`
as the library-active predicate. All of them move to `/biblioteca` in one step.

## Scope

**In:**

- New `app/biblioteca/page.tsx` holding the current library screen, with its own
  `metadata` export.
- `app/page.tsx` replaced by the Home landing page: hero, features, game rail,
  stats, live activity, pricing, final CTA.
- New `app/styles/home.css` porting the `HOME`, `ACTIVITY` and `PRICING` blocks
  of `references/templates/home-about/styles.css` (lines 930–1069, 1621–1670,
  1672–1725).
- New `lib/home/activity.ts` holding the seeded ticker and top-player rows.
- `components/layout/Nav.tsx` gains an `Inicio` link and repoints its
  library-active predicate to `/biblioteca`.
- Every internal link that means "the library" repointed to `/biblioteca`.
- No-JS and reduced-motion safety for the `.reveal` scroll animation.

**Out of scope (for future specs):**

- The About page (`references/templates/home-about/about.jsx`) and its
  `Acerca de` nav link, including the contact form and terminal success panel.
- Wiring the ticker to real scores from `localStorage` — rejected here because
  it forces the whole activity panel client-side and needs an empty state.
- The gamepad widget CSS (`styles.css` lines 1151–1619), which belongs to the
  player screen, not to Home.
- A redirect from `/` to `/biblioteca` for old bookmarks.

## Data model

One new module. It mirrors how `lib/leaderboard/seeded-scores.ts` already
supplies deterministic display data.

```ts
// lib/home/activity.ts
type ActivityAccent = "cyan" | "magenta" | "yellow" | "green";

interface RecentScore {
  player: string;   // "NEONFOX"
  game: string;     // "Caída"
  score: number;    // 184220
  when: string;     // "hace 2 min"
  accent: ActivityAccent;
}

interface TopPlayer {
  player: string;   // "NEONFOX"
  score: number;    // 312840
}

export const RECENT_SCORES: RecentScore[];  // 7 rows
export const TOP_PLAYERS: TopPlayer[];      // 5 rows, pre-sorted desc
```

Conventions:

- Both arrays are frozen literals copied verbatim from `home.jsx`. No
  `Math.random()`, no `Date.now()` — server and client render identical HTML.
- This module is the seam where a real backend endpoint would plug in.
- Scores are formatted with the existing `formatScore` helper in `lib/format.ts`,
  not with an inline `toLocaleString` call.

The feature cards, stat blocks, pricing bullets and FAQ entries stay as literals
inside their components: they are copy, not data.

## Implementation plan

1. Create `app/biblioteca/page.tsx` with the current body of `app/page.tsx` plus
   a `metadata` export (`title: "Biblioteca"`). Leave `/` untouched for now.
   Manual test: `/biblioteca` renders the hero and the eight cards.

2. Repoint every "back to the library" link to `/biblioteca`:
   `app/juegos/[id]/page.tsx:75`, `app/not-found.tsx:21`,
   `components/player/GamePlayerScreen.tsx:156`,
   `components/hall/HallOfFameScreen.tsx:124`, and both
   `router.push("/")` calls in `components/auth/AuthForm.tsx`.
   Manual test: `grep -rn 'href="/"' app components` returns only the Nav logo.

3. Update `components/layout/Nav.tsx`: add an `Inicio` link to `/` before
   `Biblioteca` in both the desktop bar and the mobile panel, point
   `Biblioteca` at `/biblioteca`, and change the predicates to
   `homeActive = pathname === "/"` and
   `libraryActive = pathname.startsWith("/biblioteca") || pathname.startsWith("/juegos")`.
   Manual test: each route lights exactly one nav link.

4. Create `app/styles/home.css` with the ported HOME, ACTIVITY and PRICING
   rules, and register it in `app/globals.css` in the screens group, after
   `hall.css` and before `utilities.css`. Move `.av-hero .sub .blink` and its
   `@keyframes blink` from `app/styles/library.css:26` to
   `app/styles/typography.css` as a bare `.blink` selector, so the hero eyebrow
   on Home can use it. Manual test: `npm run build` succeeds and the library
   page is visually unchanged.

5. Add the no-JS guard to `home.css`: `.reveal` only hides under
   `[data-reveal="on"]`, and a `@media (prefers-reduced-motion: reduce)` block
   disables the transition plus the `float`, `bounce` and `tickin` animations.
   Manual test: with JavaScript disabled the page is fully readable.

6. Create `components/home/RevealObserver.tsx` — a client component that renders
   `null`, sets `data-reveal="on"` on `<html>` on mount, and runs the
   `IntersectionObserver` from `home.jsx` (threshold `0.12`, adds `in`, then
   unobserves). Manual test: nothing renders yet, build still passes.

7. Create `lib/home/activity.ts` with `RECENT_SCORES` and `TOP_PLAYERS`.

8. Create `components/home/FloatingSilhouettes.tsx` (the eight inline pixel SVGs,
   `aria-hidden`) and `components/home/FeatureIcon.tsx` (the four
   `currentColor` rect icons). Both are Server Components.

9. Create `components/home/HomeScreen.tsx` as a Server Component rendering the
   seven sections in order: `.home-hero`, `// 01 ¿POR QUÉ ARCADE VAULT?`,
   `// 02 JUEGOS DISPONIBLES AHORA`, `.home-stats`,
   `// 03 ACTIVIDAD EN VIVO`, `// 04 PRECIOS`, `.home-final`. All navigation
   uses `next/link`, never `onClick`. It imports `GAMES` for the rail and
   `RECENT_SCORES` / `TOP_PLAYERS` for the activity panel.

10. Replace `app/page.tsx` with a thin Server Component that exports `metadata`
    and renders `<RevealObserver />` and `<HomeScreen />`.
    Manual test: `/` shows the landing page, `/biblioteca` the library.

## Acceptance criteria

All 11 criteria pass: 3 verified by `grep`/code inspection, 2 verified by
`npm run build` and `npm run lint`, and 6 verified with Playwright against the
running dev server (headless Chromium, real scrolling, and a
`javaScriptEnabled: false` context), checking both markup and the browser
console across `/`, `/biblioteca`, `/juegos/caida`, `/juegos/caida/jugar`,
`/salon` and `/acceso`.

- [x] `/` renders the landing page and `/biblioteca` renders the game grid.
- [x] The nav shows four items — `Inicio`, `Biblioteca`, `Salón de la Fama`,
      plus the auth button — and exactly one link carries `.active` on each of
      `/`, `/biblioteca`, `/juegos/caida` and `/salon`.
- [x] No file under `app/` or `components/` links to `/` except the nav logo.
- [x] The hero shows the three title lines `EL ARCADE` / `CLÁSICO ESTÁ` /
      `DE VUELTA` and two CTAs pointing to `/biblioteca` and `/acceso`.
- [x] The game rail shows the first six entries of `GAMES`, each linking to
      `/juegos/<id>`.
- [x] The activity panel renders 7 ticker rows and 5 top-player rows read from
      `lib/home/activity.ts`, with the first three rows carrying
      `top1` / `top2` / `top3`.
- [x] The pricing section renders the `$0 / SIEMPRE` card with its six bullets
      and the three FAQ items.
- [x] Loading `/` produces no React hydration warning in the console.
- [x] With JavaScript disabled every section of `/` is visible.
- [x] `npm run build` and `npm run lint` both pass with no new warnings.
- [x] All new UI copy is Spanish; all identifiers and comments are English.

## Decisions

- **Yes:** Home at `/`, library at `/biblioteca`. Matches the prototype nav and
  the project's Spanish route segments (`/salon`, `/acceso`, `/juegos`).
- **No:** Home at `/inicio` with the library left at `/`. Cheaper, but the
  landing page stops being the landing page.
- **Yes:** `HomeScreen` is a Server Component; only `RevealObserver` is a client
  component. Home has no state — the prototype's `onClick` handlers exist only
  because it used a hash router.
- **No:** porting `home.jsx` as one `"use client"` component. It would ship
  ~340 lines of static markup to the browser for one `IntersectionObserver`.
- **Yes:** seeded activity data in `lib/home/activity.ts`. Deterministic, so
  server and client HTML match, and the backend seam is explicit.
- **No:** feeding the ticker from `localStorage` scores. It forces a client
  boundary and an empty state; it can be a later spec once a backend exists.
- **Yes:** the stats block reports `GAMES.length` instead of the prototype's
  hardcoded `12+`. The catalog has eight games; the number must not lie.
- **Yes:** the pricing section ships complete. It is the only place that states
  the portal is free with no account required.
- **No:** an `Acerca de` nav link. The About page is not in this spec, and a
  link to a 404 is worse than no link.
- **Yes:** `.reveal` gated behind `[data-reveal="on"]`. Without it, a visitor
  with JavaScript off sees an empty page below the hero.

## Risks

| Risk                                                                     | Mitigation                                                                                    |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| An internal link to `/` is missed and silently lands on Home instead of the library | Step 2 ends with a repo-wide `grep` for `href="/"`; the nav logo is the only allowed hit |
| `.reveal` leaves content at `opacity: 0` when JavaScript fails           | The hidden state applies only under `[data-reveal="on"]`, which the client component sets on mount |
| The eight floating silhouettes animate continuously and cost battery on mobile | `aria-hidden`, and the `float` animation is disabled under `prefers-reduced-motion`      |
| `home.css` class names collide with existing screens (`.stat-block`, `.divider`) | The port is diffed against `app/styles/` before landing; `home.css` is registered after the screen files and before `utilities.css` |

## What is **not** in this spec

- The About page and its contact form.
- Real activity data from a backend or from `localStorage`.
- A redirect from `/` to `/biblioteca` for old links.

Each one of those, if it lands, goes in its own spec.
