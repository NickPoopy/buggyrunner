# Architecture Guide

BuggyRunner is a client-only Phaser 3 game structured around a strict separation
between **pure game logic** and **rendering/orchestration**. This keeps the fun
parts testable and the engine parts thin.

## Layered overview

```
┌──────────────────────────────────────────────────────────────┐
│  Scenes (Phaser)          Boot · Preload · Menu · Game · Hud  │
│                           Pause · GameOver · Settings         │
│  – rendering, input wiring, orchestration                     │
├──────────────────────────────────────────────────────────────┤
│  Entities & game math     Player · RunnerEntity · LaneMath    │
├──────────────────────────────────────────────────────────────┤
│  Systems (PURE, tested)   ScoreSystem · Spawner · Difficulty  │
│                           PowerUpManager · SaveManager        │
│                           Settings · Achievements · Rng       │
├──────────────────────────────────────────────────────────────┤
│  Core (glue)              Services · EventBus · TextureFactory│
│                           SceneKeys · types                   │
├──────────────────────────────────────────────────────────────┤
│  Config (data)            Balance · Content · Palette         │
│                           GameConfig                          │
└──────────────────────────────────────────────────────────────┘
```

**Rule of thumb:** anything that decides *what happens* lives in `systems/` and
is unit-tested; anything that decides *how it looks* lives in `scenes/` and
`game/entities/`.

## Key patterns

### Service container

`core/Services.ts` bundles the long-lived singletons — `EventBus`, `SaveManager`,
`SettingsManager`, `AudioManager`. It is created once in `main.ts` and stored in
the Phaser **registry**, so every scene reaches it via `this.services`
(`BaseScene`). This avoids global imports and keeps dependencies explicit.

### Typed event bus

`core/EventBus.ts` provides a small strongly-typed pub/sub. Gameplay
(`GameScene`) **emits** semantic events (`score:changed`, `powerup:activated`,
`achievement:unlocked`, …); the `HudScene` and `AudioManager` **subscribe**. The
HUD never reads gameplay internals — it only reacts to events. This decouples
presentation from simulation and makes the HUD independently replaceable.

### Configuration-driven content

All tuning lives in `config/Balance.ts`; all flavour (obstacles, collectables,
power-ups, themes, achievements, humour, skins) lives in `config/Content.ts`.
Adding a new obstacle is a data edit — a matching texture is generated
automatically. No engine code changes required.

### Pure logic + injected randomness

Systems take an injected `Rng` (seeded mulberry32) rather than calling
`Math.random()`. This makes the **Daily Challenge** reproducible and lets tests
assert exact spawn sequences and fairness guarantees.

### Object pooling

World entities (`RunnerEntity`) are drawn from a fixed-size Phaser physics group
(`POOL_SIZE = 48`) and recycled when they scroll past the player. No per-spawn
allocation during play, minimising garbage-collection hitches.

### Procedural assets

`core/TextureFactory.ts` draws every sprite with Phaser Graphics at preload and
caches them in the texture manager. `AudioManager` synthesises all sound with the
Web Audio API. The shipped bundle therefore contains **no binary media**.

## Scene lifecycle

```
Boot → Preload (generate textures) → Menu
Menu → Game (+ Hud launched in parallel)
Game ⇄ Pause (overlay; Game paused)
Game → GameOver → Game | Menu
Menu ⇄ Settings
```

`GameScene` owns the simulation and runs `HudScene` as a parallel overlay scene.
Pausing launches `PauseScene` on top and pauses both Game and Hud.

## Data flow during a run

```
InputManager ──action──► GameScene.handleAction ──► Player state change
GameScene.update(dt):
  Difficulty.speed/gap ─► world scroll + Spawner.nextRow (Rng)
  Player.tick ─► manual jump/slide physics
  physics.overlap ─► onOverlap ─► ScoreSystem / PowerUpManager
  emit score/combo/distance/theme/humour ─► EventBus ─► HudScene
on death:
  SaveManager.recordRun ─► evaluateAchievements ─► emit run:over ─► GameOver
```

## Why Phaser + Vite (not React)

The brief requires a pure, static, backend-free HTML5 game deployable to GitHub
Pages. Phaser gives a mature Canvas/WebGL renderer, input and physics; Vite gives
fast builds and a tiny static output. React/SSR would add weight and a runtime
model unsuited to a 60 FPS game loop. See
[ADR-0001](adr/0001-tech-stack.md).
