# SPEC 02 — Polish: guest mode, dead state, Spanish register

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-07-26
> **Objective:** Make guest mode observable in the UI, remove the dead `lives` state in the player screen, fix the leaderboard seed collision, and unify every Spanish UI string to a neutral register.

## Why this spec exists

Four small defects survived the port from `references/templates/` recorded in
SPEC 01. Three of them were copied from the prototypes; one was introduced by
the port. None is worth its own spec, and none touches the others.

The leaderboard seed collision is the only one a user would call a bug: two
games show byte-identical top-10 tables.

## Scope

**In:**

- `continueAsGuest()` in `lib/auth/session-context.tsx` writes a real session `{ name: "INVITADO", guest: true }` instead of `null`.
- `Session` type in `lib/auth/types.ts` gains a `guest: boolean` field.
- `Nav.tsx` renders the guest session like any other: `INVITADO ▾`, with sign-out.
- `GamePlayerScreen.tsx` keeps the three-heart HUD row but replaces `useState(3)` with a module constant, since nothing decrements it.
- `detailSeed()` and `hallSeed()` in `lib/leaderboard/seeded-scores.ts` derive their seed from a `djb2` hash of the game id instead of its length, so same-length ids stop sharing a leaderboard.
- `app/not-found.tsx` copy rewritten from Rioplatense voseo to neutral Spanish.
- A sweep of every UI string across the six screens, confirming neutral register.

**Out of scope (for future specs):**

- Making lives actually decrement. That needs a real game.
- Real authentication or account creation.
- Distinguishing guest scores from account scores in storage — SPEC 03 territory.

## Data model

One existing structure changes. `Session` stops using `null` to mean guest:

```ts
interface Player {
  name: string;
  guest: boolean;   // new
}
type Session = Player | null;   // null now means "no session at all"
```

A guest session is `{ name: "INVITADO", guest: true }`.

Migration: none. `parseSession()` in `lib/auth/session-context.tsx` already
rejects anything without a string `name`, so a stored pre-SPEC-02 session
deserializes with `guest` undefined. Read it as `guest ?? false` — an existing
signed-in player stays signed in.

The doc comment on `Session` currently states that `null` is guest mode. That
comment becomes wrong with this change and must be rewritten.

## Implementation plan

1. Add `guest: boolean` to `Player` in `lib/auth/types.ts`. Rewrite the stale
   `Session` doc comment. In `parseSession()`, read the flag as `guest ?? false`
   so a session stored before this spec still deserializes.
   Manual test: `npm run build` passes; an existing signed-in session survives a reload.
2. Change `continueAsGuest()` in `lib/auth/session-context.tsx` to write
   `{ name: "INVITADO", guest: true }`.
   Manual test: press "JUGAR COMO INVITADO", the nav shows `INVITADO ▾`, a reload
   keeps it, and sign-out clears it.
3. In `components/player/GamePlayerScreen.tsx`, replace `useState(3)` with a
   module constant `STARTING_LIVES = 3` and drop the reset from `restart()`.
   Manual test: the HUD still shows three hearts; `npm run lint` reports no unused binding.
4. In `lib/leaderboard/seeded-scores.ts`, replace `gameId.length` in both
   `detailSeed()` and `hallSeed()` with a small `djb2` string hash of the id.
   Manual test: `/juegos/caida` and `/juegos/rocas` show different top-10 tables,
   and reloading either one shows the same rows it showed before.
5. Rewrite `app/not-found.tsx` copy in neutral Spanish, then sweep the other five
   screens for voseo forms.
   Manual test: no `-á`/`-é` imperative voseo forms remain in any UI string.

## Acceptance criteria

Verified on 2026-07-26. Items 1 to 5 and 7 to 8 were confirmed in a browser by
the maintainer; the rest by `npm run build`, `npm run lint`, and two throwaway
scripts that replicate the leaderboard generator and extract every UI string.

- [x] Pressing "JUGAR COMO INVITADO" navigates to `/` and the nav shows `INVITADO ▾`.
- [x] Reloading the page keeps the guest session visible in the nav.
- [x] Pressing `INVITADO ▾` clears the session, and the nav shows "Iniciar Sesión" again.
- [x] A session stored before this spec still shows its player name after the upgrade.
- [x] `localStorage["av_user"]` holds `{"name":"INVITADO","guest":true}` during a guest session.
- [x] The player HUD shows three hearts, and `npm run lint` reports no unused binding
      in `components/player/GamePlayerScreen.tsx`.
- [x] `/juegos/caida` and `/juegos/rocas` show different top-10 tables.
- [x] `/salon` shows different tables for the `caida` and `rocas` tabs.
- [x] Reloading any leaderboard shows the same rows it showed before the reload.
- [x] No UI string in any of the six screens uses voseo imperative forms.
- [x] `npm run build` and `npm run lint` both pass.

## Decisions

- **Yes:** a guest session is a real object, `{ name: "INVITADO", guest: true }`.
  It makes guest mode observable in the nav, which is the whole point.
- **No:** an empty session plus a "MODO INVITADO" badge. That leaves the stored
  state identical for a guest and for someone who never signed in, so nothing
  downstream can tell them apart.
- **No:** leaving guest mode as it is. The product brief asks for guest mode
  explicitly, and today the button changes nothing a user can see.
- **Yes:** read the flag as `guest ?? false` when deserializing. A session
  stored before this spec has no flag, and relying on `undefined` being falsy
  is luck rather than design.
- **Yes:** keep the three-heart HUD row, backed by a module constant.
  **No:** delete the row. It is part of the template's look, and a constant is
  honest about nothing decrementing it.
- **No:** making lives decrement. That requires a real game, which is out of
  scope for the whole MVP.
- **Yes:** a `djb2` hash of the game id as the leaderboard seed. Deterministic,
  so hydration stays safe, and distinct for ids of equal length.
- **No:** a random seed. It breaks hydration on all eight prerendered detail pages.
- **No:** a hand-written seed table keyed by game id. It works, but every new
  game needs an edit in a second place, and forgetting is silent.
- **Yes:** neutral Spanish across all UI copy. Six of the seven screens already
  use it; `app/not-found.tsx` was the outlier.
- **No:** voseo across all UI copy. It would mean rewriting six screens to match one.

## Risks

| Risk | Mitigation |
| --- | --- |
| A `djb2` hash can still collide, just far less often than string length does. | The acceptance criteria pin the known collision pair, `caida` and `rocas`. A future collision is a visible duplicate, not a crash. |
| Changing the seed function changes the contents of every leaderboard in the app. | Expected and harmless — the rows were always fabricated. Any screenshot or expectation recorded against the old rows becomes stale. |
| A signed-in player could type `INVITADO` as their name and be indistinguishable from a guest in the nav. | Accepted. The `guest` flag in storage is the real discriminator; the displayed name was never unique. |

## What is **not** in this spec

- Lives that actually decrement during play.
- Reading saved scores into any leaderboard — SPEC 03.
- Any change to the seeded leaderboard's row format or styling.

Each one of those, if it lands, goes in its own spec.
