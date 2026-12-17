# AGENTS.md

Instructions for AI coding agents working in this repository. Read `README.md` and `PLAN.md` first. `PLAN.md` holds the architecture decisions and the current milestone.

## Hard rules

- Never run any git command except read-only ones (status, diff, log).
- Never run gw, gwclean or any other shell function that wraps git.
- Edit files with your edit and create tools, not with scripts.
- Do not add runtime dependencies. If you think one is needed, stop and explain why instead of adding it. Dev dependencies also need a stated reason.
- Do not use assets, names or text from commercial games. Use placeholder shapes or openly licensed assets, and record every asset in `CREDITS.md`.

## Simulation (`packages/rts-sim`)

- No DOM or browser APIs. The package's tsconfig has no `DOM` lib, so keep it that way.
- No floats in game state. Positions are integers (1 tile = 256 sub-units).
- No `Math.random()`, `Date.now()` or `performance.now()`. Use the seeded PRNG stored in game state.
- Iterate entities in a stable order (by ID).
- State changes happen only by applying commands during a tick.
- Any change that affects simulation needs a test, including a determinism check with `hashState`.

## Code style

- TypeScript strict mode. No `any`; use `unknown` and narrow it.
- Prefer plain functions and data over classes in the simulation.
- Keep game content (unit stats, maps) in JSON under `games/<game>/content/`, not in code.
- American English spelling in code, comments and docs.

## Workflow

- Work on one milestone item at a time, and keep changes small and focused.
- Before you finish, run `pnpm test` and `pnpm build`, then report the results.
- Summarize what you changed and what you deliberately left out.
