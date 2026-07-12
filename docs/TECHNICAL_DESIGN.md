# Technical Design Document

## Goals

- 60 FPS on mid-range mobile hardware.
- Fast load; tiny static bundle; no backend.
- Deterministic, testable simulation.
- Maintainable, configuration-driven codebase.

## Runtime & rendering

- **Phaser 3** with `AUTO` renderer (WebGL where available, Canvas fallback).
- **Design resolution** 720×1280 (portrait), `Scale.FIT` + `CENTER_BOTH`, so the
  canvas letterboxes to any viewport while gameplay maths stay resolution-fixed.
- Arcade physics is used only for **overlap tests** (world gravity is disabled);
  the player's jump/slide uses lightweight manual integration for precise feel.

## Simulation model

- The world scrolls towards a fixed player near the bottom; "forward" distance is
  derived from scroll pixels (`pixelsPerMetre = 42`).
- `update(time, delta)` is delta-driven; all motion scales by `delta` so the game
  is frame-rate independent. Slow-motion applies a `timeScale` to world scroll.
- **Spawning:** distance accumulates until it exceeds the current spawn gap; a new
  row is requested from `Spawner`, which returns one `SlotContent` per lane.

## Determinism & fairness

- All randomness flows through a seeded `Rng` (mulberry32). The Daily Challenge
  seeds from the date so every player faces the same run.
- `Spawner` guarantees a survivable path every row (the "safe lane" is never an
  obstacle) and only introduces harder hazards at their configured tier. Both
  properties are asserted in `tests/spawner.test.ts`.

## Performance strategy

| Technique | Where |
| --------- | ----- |
| Object pooling (no per-spawn allocation) | `GameScene` + `RunnerEntity` group |
| Procedural textures cached once | `TextureFactory` at preload |
| Tile-sprite scrolling backgrounds | `GameScene.buildBackground` |
| Event-driven HUD (no per-frame polling of state) | `EventBus` → `HudScene` |
| Manual jump physics (no physics solver overhead) | `Player.tick` |
| Loop sleep when tab hidden | `main.ts` visibility handler |
| Manual chunk split (`phaser` vendor chunk) | `vite.config.ts` |
| Reduced-motion disables particles/shake | Settings-gated in `GameScene` |

## Memory management

- Fixed pool size bounds live objects.
- Particle emitters are short-lived and destroyed on completion.
- Scenes remove their event subscriptions on `SHUTDOWN` (`HudScene`, `GameScene`)
  to prevent listener leaks across runs.

## Persistence

- `localStorage` via a small `KeyValueStore` interface, with an in-memory
  fallback (`MemoryStore`) for sandboxed iframes and tests.
- Save data is **versioned** and migrated onto defaults on load, so adding fields
  never corrupts existing saves.

## Audio

- A single `AudioContext`, unlocked on first user gesture (autoplay policy).
- SFX are short oscillator sweeps; ambience is a 3-oscillator drone. A master
  gain node applies volume/mute; changes are ramped to avoid clicks.

## Input abstraction

`InputManager` normalises keyboard, touch (swipe + tap), on-screen buttons and
gamepad into a single `ActionName` stream (`left`, `right`, `jump`, `slide`,
`pause`). Gameplay never branches on input source.

## Build & tooling

- **Vite** dev server + production build; TypeScript strict; ESLint (zero
  warnings) + Prettier; Vitest + jsdom for tests; v8 coverage with thresholds.
- `BASE_PATH` env var lets the same build target either root or a Pages subpath.

## Testing surface

Pure systems are unit-tested (67 tests). Rendering/entities/scenes are validated
via the successful production build and manual/e2e smoke testing. See
[TESTING.md](TESTING.md).

## Known limitations / trade-offs

- Portrait-first layout; landscape works but is letterboxed (see backlog).
- Procedural art is stylised/geometric rather than illustrated.
- No networked leaderboards (by design — no backend).
