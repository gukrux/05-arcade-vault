# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Skills

Usa siempre /frontend-design para diseñar la interfaz de usuario.


## Commands

```bash
npm run dev     # dev server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # bare `eslint` (flat config), NOT `next lint`
```

No test runner is configured — there are no test dependencies, no test script, and no test files. Do not assume a test command exists; propose one before writing tests.

## Next.js 16 — read the bundled docs first

Per `AGENTS.md`, this project's Next.js differs from the version in the model's training data. The authoritative docs ship with the dependency:

- `node_modules/next/dist/docs/index.md` — entry point
- `node_modules/next/dist/docs/01-app/` — App Router (this project uses App Router; there is no `pages/`)
- `node_modules/next/dist/docs/01-app/01-getting-started/`, `02-guides/`, `03-api-reference/`

Read the relevant guide before writing code that touches routing, data fetching, metadata, fonts, or caching. Heed deprecation notices.

## Project conventions

**Tailwind v4, CSS-first.** There is no `tailwind.config.*` and one should not be created. Theme tokens live in the `@theme` block of `app/globals.css`; `postcss.config.mjs` loads `@tailwindcss/postcss` alone (no autoprefixer, no postcss-import).

**Path alias.** `@/*` maps to the repository root (`./*`), not `src/`. There is no `src/` directory — `@/components/Foo` resolves to `<root>/components/Foo`.

**Font gotcha.** `app/globals.css` sets `body { font-family: Arial, Helvetica, sans-serif; }`, which overrides the `--font-*` variables declared in `@theme`. Change that rule when wiring up real fonts, or they will silently not apply.

## Product brief

`prompt-arcade-vult.md` is the requirements document for "ARCADE VAULT", a retro arcade game portal: a game library grid, game detail with leaderboard, a player screen embedding games in a sandboxed iframe/canvas, auth (including guest mode), and a hall-of-fame leaderboard.

Two constraints from that brief that are easy to violate:

- **All user-facing UI text must be in Spanish** — labels, buttons, nav, form fields, modal copy, placeholders. Code identifiers and comments stay in English.
- Guest scores go to `localStorage`; the seam where a real backend (REST or Supabase) would connect must be explicit rather than hard-coded throughout.

`README.md` states the project is meant to follow spec-driven development via `/spec` and `/spec-impl` (from `Klerith/fernando-skills`). No spec artifacts exist in the repo yet.

## Environment

`fd`, `eza`, `rg`, and `bat` are not installed here — the global instruction to prefer them over `find`/`ls`/`grep`/`cat` cannot be followed until they are installed.
