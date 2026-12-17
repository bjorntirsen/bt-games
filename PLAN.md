# PLAN

Goal: get something small live fast, then grow Ironhold one playable slice at a time. Every milestone ends with something deployed to games.bjorntirsen.se.

## Architecture decisions

- **Monorepo:** pnpm workspaces. Turborepo only if build orchestration actually starts to hurt.
- **Language:** TypeScript in strict mode (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **Runtime dependencies:** none, by default. Every added runtime dependency needs a written reason in this file.
- **Rendering:** Canvas 2D for Ironhold. Revisit (WebGL2/WebGPU) only if profiling shows Canvas 2D is the bottleneck.
- **WebAssembly:** not now. TypeScript with typed arrays is fast enough for hundreds of units. Wasm comes into question only if profiling points at a specific hot path, such as pathfinding.
- **Simulation boundary:** `packages/rts-sim` compiles with `"lib": ["ES2023"]` and no `DOM` lib, so any browser API use there is a compile error. It must never import from `games/*` or `apps/*`.
- **Determinism rules (rts-sim):**
  - Fixed tick rate of 20 Hz. The renderer interpolates between ticks.
  - Integer positions: 1 tile = 256 sub-units. No floats in game state.
  - A seeded PRNG kept in game state. No `Math.random()`, `Date.now()` or `performance.now()`.
  - Entities are always iterated in a stable order (by ID).
  - All player input becomes commands, tagged with the tick they apply on.
  - `hashState(state)` exists, so tests can compare runs.
- **Persistence:** IndexedDB behind a `SaveStore` interface. Every save carries a `schemaVersion`, and loading runs migrations. One database per game (`bt-games:ironhold`). Call `navigator.storage.persist()` on the first save.
- **Hosting:** one static site. The portal is at `/`, each game at `/<game>/`. Nginx on the VPS, deployed with Coolify.

## Milestones

### Hello portal
- [x] Scaffold the workspace: root `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, Vitest
- [x] `apps/portal`: a static page listing Ironhold as "coming soon"
- [x] `games/ironhold`: a canvas that fills the window and draws a test grid
- [x] `scripts/assemble-site.mjs`: builds the portal into `dist/` and each game into `dist/<game>/`
- [x] Deploy to games.bjorntirsen.se through Coolify, with HTTPS

### A unit that moves
- [x] Tile map loaded from JSON (grass, water, trees, gold mine)
- [x] Camera: edge-scroll and arrow keys; clamp to map bounds
- [x] Click and box selection
- [x] Right-click to move, using A* on the tile grid in `rts-sim`
- [x] Fixed-tick loop with render interpolation
- [x] Tests: pathfinding, and determinism (same commands → same `hashState`)
- [ ] Visitor analytics with GoatCounter (no cookies), preferably self-hosted on the VPS; mention it in the README
  - The build supports it. Left to do: run GoatCounter on the VPS, and set `GOATCOUNTER_URL` for the build in Coolify

### Economy
- [ ] Town hall and worker units
- [ ] Worker gathers gold from the mine and returns it to the town hall
- [ ] Resource counter in the HUD
- [ ] Train a worker from the town hall (cost, queue, build time)

### Save and load
- [ ] `packages/persistence` with an IndexedDB `SaveStore`
- [ ] Save slots and an autosave; load from a menu
- [ ] Test: save → load → keep simulating gives the same hash as never saving

### Combat
- [ ] Soldier unit; attack command; hit points; death
- [ ] Barracks building
- [ ] Simple local collision avoidance between units
- [ ] Support link in the portal footer and README (a plain link or number, no third-party widget script); choose from `docs/support-options.md`

### Building and fog
- [ ] Building placement with a footprint check; workers construct buildings
- [ ] Fog of war: unexplored, explored and visible tiles

### First opponent
- [ ] Scripted AI that gathers, builds, trains and attacks in waves
- [ ] Win and loss conditions; a skirmish setup screen

## Later
- Original art and audio pass (`CREDITS.md` for every asset)
- Replays (the command log + seed)
- Optional login through bt-auth-server; syncing guest saves to an account
- Lockstep multiplayer over WebSocket (a relay that forwards commands only)
- Second game (sci-fi, 2.5D) reusing `rts-sim`

## Runtime dependency log

| Package | Used in | Reason |
| ------- | ------- | ------ |
| (none)  |         |        |
