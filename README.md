# bt-games

Browser games at [games.bjorntirsen.se](https://games.bjorntirsen.se), no sign-up needed. Your progress is saved in your browser.

The first game is **Ironhold** (working title), a classic 2D real-time strategy game inspired by the RTS games of the mid-90s. The plan is to add more games over time, built on the same simulation core.

## Principles

- **Near-zero runtime dependencies.** The games run on the web platform itself: Canvas 2D, Pointer Events, Web Audio and IndexedDB. Dev tooling (TypeScript, Vite, Vitest) is fine. Runtime libraries are not added without a clear reason.
- **Deterministic simulation.** Game logic runs in fixed ticks using integer math and a seeded RNG, with no DOM access. The same commands always produce the same game state. That's what makes saves, replays and future multiplayer possible.
- **Original content only.** All names, art, audio and maps are original or come from openly licensed sources (see `CREDITS.md`). No assets or trademarks from commercial games.
- **Guest-first.** Nothing requires an account. Login may come later, as an optional way to sync saves.

## Repository layout

```
apps/portal/            Landing page at /, lists the games
games/ironhold/         First game: UI, input, Canvas renderer, content (units, maps)
packages/rts-sim/       Deterministic RTS simulation, no DOM, no runtime deps
packages/persistence/   SaveStore interface + IndexedDB implementation
packages/assets/        Shared sprites, fonts and audio
scripts/                Build helpers (e.g. assembling the deployable site)
```

All games are served from the same origin under their own paths (`/ironhold/`, ...), so each game uses its own namespaced IndexedDB database.

## Getting started

Requirements: Node.js 22+ and pnpm.

```sh
pnpm install
pnpm dev        # run the portal and games locally
pnpm test       # run unit tests, including determinism tests
pnpm build      # build everything into dist/
```

## Deployment

`pnpm build` produces a static site in `dist/`. It is served by Nginx on a self-hosted VPS and deployed through Coolify.

## Analytics

Visits can be counted with [GoatCounter](https://www.goatcounter.com), which sets no cookies and stores no IP addresses. Set `GOATCOUNTER_URL` to the address of a GoatCounter server, such as `https://stats.example.com`, when running `pnpm build`. Without it, the pages contain no analytics at all, and `pnpm dev` never includes it.

## License

Code is MIT-licensed. Art, audio and other game content are covered separately; see `CREDITS.md` for each asset's license.
