# SPEC 01 — Retro arcade portal: the five visual screens

> **Status:** Implemented
> **Depends on:** —
> **Date:** 2026-07-26
> **Objective:** Record, retroactively, the already-built visual baseline of ARCADE VAULT — five screens ported from `references/templates/` as static Next.js routes, with no playable game.

## Why this spec exists

The five screens were built directly from the HTML/JSX prototypes in
`references/templates/` before any spec existed. This document records that
baseline so later specs have something concrete to depend on, and so the
decisions already taken in the code are not silently reopened.

It is retroactive. Nothing here is work to be done.

## Scope

**In:**

- Five screens ported from `references/templates/` to App Router routes: `/` (library), `/juegos/[id]` (detail), `/juegos/[id]/jugar` (player shell), `/acceso` (auth), `/salon` (hall of fame).
- Shared chrome: `components/layout/Nav.tsx` with desktop links, credit counter and mobile slide-over panel; `components/layout/Footer.tsx`.
- `app/not-found.tsx` — a sixth screen with no template counterpart.
- The 950-line `references/templates/styles.css` split into 14 files under `app/styles/`, imported from `app/globals.css`.
- Fonts through `next/font/google` (Press Start 2P, JetBrains Mono, Courier Prime), self-hosted at build time.
- Static catalog of 8 games in `lib/games/catalog.ts`.
- Deterministic fake leaderboards in `lib/leaderboard/seeded-scores.ts`.
- Session persisted in `localStorage` under the `av_user` key, read through `lib/auth/session-context.tsx`.
- Backend seam: the `ScoreRepository` port in `lib/scores/types.ts`, bound to a localStorage adapter in `lib/scores/index.ts`.
- All UI copy in Spanish; all identifiers and comments in English.

**Out of scope (for future specs):**

- Any playable game. The CRT frame renders a decorative attract-mode scene.
- Real authentication. The form accepts any input and validates nothing.
- A server backend. The Google and GitHub buttons are inert.
- Reading saved scores back into a leaderboard — SPEC 03.
- Guest mode as an observable state — SPEC 02.

## Data model

All structures below already exist. This section records them as the baseline
later specs build on.

**Game catalog** — `lib/games/types.ts`, populated by `lib/games/catalog.ts` (8 entries):

```ts
interface Game {
  id: string;        // slug, also the route segment
  title: string;
  short: string;     // one-line pitch on the library card
  long: string;      // full description on the detail screen
  cat: GameCategory; // "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS"
  cover: string;     // CSS class of the pure-CSS cover art
  color: GameAccent; // "cyan" | "magenta" | "yellow" | "green"
  best: number;
  plays: string;
}
```

**Session** — `lib/auth/types.ts`, persisted at `localStorage["av_user"]`:

```ts
interface Player { name: string }  // uppercase, max 10 chars
type Session = Player | null;      // null means no session
```

**Scores** — `lib/scores/types.ts`, persisted at `localStorage["av_scores"]` as a flat array:

```ts
interface ScoreEntry { game: string; name: string; score: number; at: number }
type NewScoreEntry = Omit<ScoreEntry, "at">;

interface ScoreRepository {
  save(entry: NewScoreEntry): Promise<void>;
  listByGame(gameId: string): Promise<ScoreEntry[]>;
}
```

**Placeholder leaderboard row** — `lib/leaderboard/seeded-scores.ts`. Not
persisted; regenerated on every render from a deterministic seed:

```ts
interface ScoreRow { rank: number; name: string; score: number; date: string }
```

Conventions:

- Scores render through `formatScore()` in `lib/format.ts`, one `Intl.NumberFormat("es-ES")` instance.
- Repository methods are async even though the localStorage adapter is synchronous, so swapping in REST or Supabase touches only `lib/scores/index.ts`.
- Both storage keys are unversioned.

## Implementation plan

This spec is retroactive. The steps below record how the baseline was built,
in the order the files depend on each other.

1. Split `references/templates/styles.css` into 14 files under `app/styles/`
   (`theme`, `base`, `typography`, `background`, `buttons`, `utilities`,
   `nav`, `library`, `covers`, `detail`, `player`, `hall`, `auth`,
   `enhancements`) and import them from `app/globals.css`.
2. Define the domain types and the catalog: `lib/games/types.ts`,
   `lib/games/catalog.ts` (8 games), `lib/format.ts`.
3. Add the deterministic placeholder leaderboard: `lib/leaderboard/seeded-scores.ts`.
4. Add the session store: `lib/auth/types.ts` and `lib/auth/session-context.tsx`,
   backed by `useSyncExternalStore` over `localStorage["av_user"]`.
5. Add the score seam: `lib/scores/types.ts`, `lib/scores/local-storage-repository.ts`,
   `lib/scores/index.ts`.
6. Wire the shell in `app/layout.tsx`: fonts via `next/font/google`, decorative
   background layers, skip link, `SessionProvider`, `Nav`, `Footer`.
7. Build the library screen: `app/page.tsx`, `components/library/LibraryBrowser.tsx`,
   `components/library/GameCard.tsx`.
8. Build the detail screen: `app/juegos/[id]/page.tsx` with `generateStaticParams`
   and `generateMetadata`, plus `components/detail/Leaderboard.tsx`.
9. Build the player shell: `app/juegos/[id]/jugar/page.tsx` and
   `components/player/GamePlayerScreen.tsx`, including the CRT frame and the
   game-over modal that writes through the score seam.
10. Build the auth screen: `app/acceso/page.tsx` and `components/auth/AuthForm.tsx`.
11. Build the hall of fame: `app/salon/page.tsx` and `components/hall/HallOfFameScreen.tsx`.
12. Add `app/not-found.tsx` for unknown game ids.

## Acceptance criteria

All criteria verified on 2026-07-26. Provenance, because a fully ticked list
says nothing about how it got that way:

- Items on the build, lint, catalog, fonts and repository-layout criteria were
  proven by `npm run build` and `npm run lint`.
- The 404 route and the active nav link were proven by reading the dev server's
  rendered HTML with `curl`.
- The nine interactive criteria — typing in the search field, the category
  chips, the card tilt, the mobile panel, the player HUD, the game-over modal
  and the save toast — were exercised in a browser by the maintainer.

- [x] `npm run build` completes with no errors and prerenders 22 routes.
- [x] `npm run lint` reports no errors.
- [x] The five template screens each resolve to a route: `/`, `/juegos/[id]`,
      `/juegos/[id]/jugar`, `/acceso`, `/salon`.
- [x] `lib/games/catalog.ts` exports 8 games, and both `/juegos/[id]` routes
      prerender one page per game.
- [x] Every UI string in the six screens is in Spanish; every identifier and
      comment is in English.
- [x] No `tailwind.config.*` file exists and no `src/` directory exists.
- [x] Fonts load through `next/font/google`, with no runtime request to Google.
- [x] `lib/scores/index.ts` is the only place binding a `ScoreRepository`
      implementation, and no screen imports the localStorage adapter directly.
- [x] The library search field filters cards by title as you type.
- [x] The category chips filter the grid, and `TODOS` restores it.
- [x] Searching for a title that matches nothing shows `NO HAY RESULTADOS`.
- [x] Hovering a game card tilts it toward the cursor and releases on exit.
- [x] The nav hamburger opens the mobile panel, and the backdrop closes it.
- [x] The active nav link stays lit on `/`, `/juegos/[id]` and `/juegos/[id]/jugar`.
- [x] The player screen's score climbs while running and freezes on `PAUSA`.
- [x] Pressing `FIN` opens the game-over modal with the final score.
- [x] Saving a score in the modal replaces the input row with `▸ PUNTUACIÓN GUARDADA_`.
- [x] An unknown game id renders `app/not-found.tsx` with a 404 status.

## Decisions

Decisions embodied in the existing code, recovered from the implementation.

- **Yes:** real App Router routes per screen. **No:** the hash-based client
  router from `references/templates/app.jsx`. Real routes give each screen a
  shareable URL, prerendering, and per-page metadata.
- **No:** the templates' `window.Nav = Nav` globals. ES modules with the `@/*`
  alias, which resolves to the repository root.
- **Yes:** a deterministic linear congruential generator for placeholder
  leaderboards. **No:** `Math.random()`. Random rows differ between the server
  and client renders, which is a hydration mismatch on every prerendered page.
- **Yes:** `useSyncExternalStore` for the session, with the parsed object
  memoized against the raw string. **No:** `useState` plus a mount effect.
  The store reads `localStorage` directly and stays correct across tabs; the
  memoization is required because snapshots are compared by identity.
- **Yes:** a `ScoreRepository` port with async methods, even though the
  localStorage adapter is synchronous. Swapping in REST or Supabase then
  changes one line in `lib/scores/index.ts` and no call site.
- **Yes:** the 950-line stylesheet split into 14 files by concern.
  **No:** one file. The split makes a screen's styles findable.
- **Yes:** Spanish route segments (`/acceso`, `/juegos`, `/salon`) to match the
  Spanish UI, while identifiers and comments stay English.
- **Yes:** the player's level derived from the score as a pure expression.
  **No:** mirroring it into state with an effect. Derived values in state
  drift from their source.
- **Yes:** the game card's title anchor covers the whole card via `::after`,
  and the `JUGAR` button is `aria-hidden` with `tabIndex={-1}`. One tab stop
  per card instead of two that go to the same place.
- **No:** a `tailwind.config.*` file. Tailwind v4 is CSS-first; tokens live in
  the `@theme` block of `app/globals.css`.

## Risks

| Risk | Mitigation |
| --- | --- |
| Both storage keys (`av_user`, `av_scores`) are unversioned, so a future shape change reads stale data as valid. | `parseSession()` already validates the session's shape and falls back to `null`. The score adapter validates only that the payload is an array. Version the keys when either shape changes. |
| The JS card tilt writes an inline `transform`, which outranks the `.card:hover { transform: none }` rule in `app/styles/enhancements.css:82`. Cards still tilt under reduced motion. | Read `matchMedia("(prefers-reduced-motion: reduce)")` in `GameCard` and skip the handler. Not fixed in this spec. |
| The seeded leaderboards look like production data and could be mistaken for it. | `lib/leaderboard/seeded-scores.ts` documents that it is placeholder data and names `lib/scores` as its replacement. |
| `localStorage` blocked in private mode makes the session and score writes silent no-ops. | Already handled: every access is wrapped, and a failed read resolves to the signed-out state. The arcade stays usable. |

## What is **not** in this spec

- Any playable game.
- Real authentication or account creation.
- A server backend or database.

Each one of those, if it lands, goes in its own spec.
