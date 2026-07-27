# SPEC 03 — Local scores in the leaderboards

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-07-26
> **Objective:** Show the player's locally saved scores as a separate "TUS MARCAS" block beneath the seeded leaderboards on the game detail and hall of fame screens.

## Why this spec exists

SPEC 01 wired the write half of the score seam and left the read half dangling:
`listByGame()` exists in `lib/scores/local-storage-repository.ts` and no screen
calls it. A player saves a score in the game-over modal and it disappears
forever.

This spec closes the loop. It does not depend on SPEC 02 and can land in either
order.

## Scope

**In:**

- A `LocalScores` client component listing `scoreRepository.listByGame(id)` results under the heading `TUS MARCAS`.
- Mounted below the seeded rows on `/juegos/[id]` and below the hall-of-fame table on `/salon`, scoped to the selected game.
- Empty state when the player has no local scores for that game.
- Client-side read after mount, so the SSG detail page stays hydration-safe.

**Out of scope (for future specs):**

- Merging local scores into the seeded ranking. Rejected — real and fake ranks would collide.
- Cross-device sync or any server persistence.
- Deleting, editing or capping saved scores.

## Data model

This feature introduces no new data structures. It reads `ScoreEntry` records
through the `ScoreRepository` port defined in SPEC 01.

## Implementation plan

1. Create `components/scores/LocalScores.tsx` as a client component taking a
   `gameId` prop. It starts with an empty list and loads
   `scoreRepository.listByGame(gameId)` in an effect after mount, so the server
   render and the first client render match. Renders a `TUS MARCAS` heading, one
   row per entry, and an empty state when there are none.
   Manual test: mount it on the detail screen with no saved scores; the empty
   state renders and the console reports no hydration warning.
2. Add the block's styles to `app/styles/detail.css`, reusing the existing
   `.leaderboard` and `.lb-row` rules with a distinguishing modifier class.
   Manual test: the block reads as part of the same panel, not a foreign element.
3. Mount `<LocalScores gameId={id} />` below `<Leaderboard>` in
   `app/juegos/[id]/page.tsx`. The page stays a Server Component.
   Manual test: play a game, save a score, go back to the detail screen, see the
   entry with its formatted score.
4. Mount `<LocalScores gameId={tab} />` below the table in
   `components/hall/HallOfFameScreen.tsx`, keyed to the selected tab.
   Manual test: switching game tabs swaps the block's contents.

## Acceptance criteria

All 10 criteria pass: 5 verified by code inspection and the build, 5 verified by
the user in a browser.

| # | Criterion | Verified by |
| --- | --- | --- |
| 1 | With no saved scores for a game, its detail screen shows the `TUS MARCAS` empty state instead of an empty panel. | Browser |
| 2 | Saving a score in the player modal and returning to that game's detail screen shows the entry under `TUS MARCAS`. | Browser |
| 3 | The entry's score renders with thousands separators, via `formatScore()`. | `components/scores/LocalScores.tsx` |
| 4 | Entries under `TUS MARCAS` are ordered highest score first. | `lib/scores/local-storage-repository.ts` — `.sort((a, b) => b.score - a.score)` |
| 5 | A score saved for one game does not appear under another game's `TUS MARCAS`. | `lib/scores/local-storage-repository.ts` — `.filter((e) => e.game === gameId)` |
| 6 | Switching tabs in `/salon` swaps the `TUS MARCAS` block to the selected game. | Browser |
| 7 | Loading a detail screen produces no hydration warning in the console. | Browser |
| 8 | The seeded leaderboard above `TUS MARCAS` is unchanged: same rows, same order. | Browser |
| 9 | `app/juegos/[id]/page.tsx` has no `"use client"` directive. | `npm run build` — route still listed as `● (SSG)`, 8 prerendered paths |
| 10 | `npm run build` and `npm run lint` both pass. | Both clean |

- [x] With no saved scores for a game, its detail screen shows the `TUS MARCAS`
      empty state instead of an empty panel.
- [x] Saving a score in the player modal and returning to that game's detail
      screen shows the entry under `TUS MARCAS`.
- [x] The entry's score renders with thousands separators, via `formatScore()`.
- [x] Entries under `TUS MARCAS` are ordered highest score first.
- [x] A score saved for one game does not appear under another game's `TUS MARCAS`.
- [x] Switching tabs in `/salon` swaps the `TUS MARCAS` block to the selected game.
- [x] Loading a detail screen produces no hydration warning in the console.
- [x] The seeded leaderboard above `TUS MARCAS` is unchanged: same rows, same order.
- [x] `app/juegos/[id]/page.tsx` has no `"use client"` directive.
- [x] `npm run build` and `npm run lint` both pass.

## Decisions

- **Yes:** local scores in their own `TUS MARCAS` block, below the seeded rows.
- **No:** merging local scores into the seeded ranking. The seeded ranks are
  fabricated, so a merged `#04` would claim a standing that does not exist,
  and ties between real and fake scores would need arbitrary tiebreaking.
- **Yes:** a client component that loads after mount, starting from an empty list.
  Reading storage during the first render would make the server and client
  renders disagree.
- **No:** converting `app/juegos/[id]/page.tsx` to a client component. That
  trades away static prerendering for one small panel.
- **No:** a new hook or context for score reads. The `ScoreRepository` port
  from SPEC 01 is already the seam; adding a second one splits the boundary.
- **Yes:** reuse the existing `.leaderboard` and `.lb-row` rules with a
  modifier class, so the block reads as part of the same panel.

## Risks

| Risk | Mitigation |
| --- | --- |
| `av_scores` grows without bound. Every saved run appends, and nothing prunes. | Render only the top 5 entries per game. Capping what is stored belongs to a future spec. |
| Signing out does not clear `av_scores`, so the next player on that browser sees the previous one's entries under `TUS MARCAS`. | Documented as intended for now: scores belong to the browser, not the account. Revisit when a real backend lands. |

## What is **not** in this spec

- Merging local scores into the seeded ranking.
- Capping, pruning, editing or deleting stored scores.
- Cross-device or cross-browser sync.

Each one of those, if it lands, goes in its own spec.
