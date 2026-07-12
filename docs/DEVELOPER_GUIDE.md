# Developer Guide

Practical recipes for working on BuggyRunner. See
[ARCHITECTURE.md](ARCHITECTURE.md) for the why and
[FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md) for the where.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173 with hot reload
```

## Everyday commands

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run test` / `test:watch` | Run/watch unit tests |
| `npm run test:coverage` | Tests with coverage thresholds |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run check` | The full CI gate locally |

## How to… add content

### A new collectable

1. Add an entry to `Collectables` in `src/config/Content.ts` (id, label, score,
   weight, colours, optional `rare`).
2. That's it — a texture is generated automatically from its colours and it will
   start appearing in runs. Tune rarity via `weight` and the `rare` flag.

### A new obstacle

1. Add to `Obstacles` in `Content.ts`, choosing a `clearance`:
   - `jump` → a low hazard the player hops over,
   - `slide` → an overhead hazard the player slides under,
   - `switch` → a full-lane block avoided by changing lane.
2. Set `minTier` so it only appears once the run is hard enough.
3. The silhouette is generated to match the clearance so it reads correctly.

### A new power-up

1. Add to `PowerUps` in `Content.ts` and to the `PowerUpKind` union in
   `src/core/types.ts`.
2. Handle its effect in `GameScene` (`activatePowerUp`, `update` loop, and any
   per-frame behaviour such as the magnet in `updateEntities`).

### A new theme / environment

Add to `Themes` in `Content.ts` with a `fromDistance` threshold and colours. The
`GameScene` transitions to it automatically as distance increases.

### A new achievement

Add to `Achievements` in `Content.ts` with a `check(ctx)` predicate over
`ctx.run` and `ctx.profile`. It is evaluated at the end of every run.

## How to… tune the feel

All tuning lives in `src/config/Balance.ts` — speeds, gravity/jump, slide
duration, spawn gaps, combo rules, difficulty pacing. Prefer changing values here
over touching scene code.

## How to… add a scene

1. Create `src/scenes/MyScene.ts` extending `BaseScene`.
2. Add a key to `src/core/SceneKeys.ts`.
3. Register it in the `scene` array in `src/config/GameConfig.ts`.

## Debugging tips

- Set `physics.arcade.debug = true` in `GameConfig.ts` to see hitboxes.
- Use the browser Performance panel to confirm 60 FPS and check for GC spikes.
- Save/settings state lives under the `buggyrunner.*` keys in `localStorage`.
- Reset progress from **Settings → Reset Save** (or clear `localStorage`).

## Gotchas

- Phaser reserves `data` and `input` on game objects/scenes — don't shadow them
  (we use `payload`, `result`, `inputMgr`).
- Keep new **logic** in `src/systems` and cover it with a test; keep rendering in
  scenes/entities.
