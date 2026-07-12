# Testing Guide

## Philosophy

BuggyRunner isolates decision-making logic into pure, dependency-free systems so
the majority of the game can be tested fast, deterministically, and without a
browser. Rendering and Phaser glue are validated by the production build and
manual/e2e smoke testing.

## Running tests

```bash
npm run test           # run once
npm run test:watch     # watch mode
npm run test:coverage  # with coverage + thresholds
```

Coverage thresholds (enforced in `vitest.config.ts`): **60%** lines/statements/
functions, **55%** branches — over the *pure* modules (browser-coupled files are
excluded from coverage; see the exclude list).

## What is covered (67 unit tests)

| Suite | Focus |
| ----- | ----- |
| `rng.test.ts` | Determinism, ranges, weighted/pick, date seeding |
| `scoreSystem.test.ts` | Distance/combo/multiplier, decay, double-score, bonus |
| `difficulty.test.ts` | Tier curve, speed cap, spawn-gap shrink, gap guarantee |
| `spawner.test.ts` | Determinism, **always-passable** rows, tier gating |
| `saveManager.test.ts` | Profile folding, high scores, dailies, achievements, skins, migration, corruption recovery |
| `settings.test.ts` | Defaults, persistence, subscribers, palette/touch resolution |
| `achievements.test.ts` | Milestone unlocks, dedupe, empty case |
| `laneMath.test.ts` | Lane geometry & clamping |
| `powerUpManager.test.ts` | Activation, fractions, expiry, shield consumption |
| `eventBus.test.ts` | on/once/off/emit/clear semantics |
| `palette.test.ts` | Palette lookup & CSS conversion |

## Test types mapped to this project

- **Unit** — the suites above.
- **Collision/gameplay logic** — exercised via `ScoreSystem`, `PowerUpManager`,
  `Spawner` fairness, and `Player` clearance rules (logic form).
- **Save/load** — `saveManager.test.ts` incl. migration & corrupt-data recovery.
- **Input** — abstraction is thin over Phaser; behaviour verified manually and by
  the action-mapping design (see `InputManager`).
- **Performance** — object-pooling and event-driven HUD verified by the build
  and profiling; automated FPS benchmarking is on the roadmap.
- **Browser compatibility / mobile / accessibility** — manual smoke matrix
  below; automation is a roadmap item.
- **Smoke / regression** — CI runs the full suite + build on every push/PR.

## Writing a new test

```ts
import { describe, expect, it } from 'vitest';
import { Rng } from '@/systems/Rng';
import { Spawner } from '@/systems/Spawner';

it('generates a survivable row', () => {
  const row = new Spawner(new Rng(1)).nextRow(0);
  expect(row.lanes.some((l) => l.type !== 'obstacle')).toBe(true);
});
```

Keep tests deterministic — always seed the `Rng`.

## Manual smoke matrix (per release)

- Desktop Chrome/Firefox/Safari: menu → run → pause → resume → die → retry.
- Mobile Chrome (Android) & Safari (iOS): touch controls, swipes, orientation.
- Tablet: layout & scaling.
- Accessibility: each palette, high contrast, reduced motion, UI scale extremes.
- Audio: mute + each volume slider.
