# Folder Structure

```
buggyrunner/
├── index.html                 # Entry HTML + pre-loader + favicon/manifest links
├── public/                    # Static files copied verbatim
│   ├── manifest.webmanifest   # PWA manifest
│   └── .nojekyll              # Disable Jekyll on GitHub Pages
├── src/
│   ├── main.ts                # Bootstrap: create game, wire services, hide loader
│   ├── vite-env.d.ts
│   ├── config/                # DATA — no engine logic
│   │   ├── Balance.ts         # Gameplay tuning (speeds, spawn, scoring, difficulty)
│   │   ├── Content.ts         # Collectables, obstacles, power-ups, themes, humour…
│   │   ├── Palette.ts         # Colour palettes incl. accessibility variants
│   │   └── GameConfig.ts      # Phaser game config + scene list + design resolution
│   ├── core/                  # Framework glue
│   │   ├── Services.ts        # Long-lived service container (registry-shared)
│   │   ├── EventBus.ts        # Typed pub/sub
│   │   ├── TextureFactory.ts  # Procedural texture generation
│   │   ├── SceneKeys.ts       # Scene id constants
│   │   └── types.ts           # Shared, framework-independent types
│   ├── systems/               # PURE logic (unit-tested)
│   │   ├── Rng.ts             # Seeded PRNG (mulberry32) + date seeding
│   │   ├── Difficulty.ts      # Difficulty curve helpers
│   │   ├── ScoreSystem.ts     # Score + combo model
│   │   ├── Spawner.ts         # Procedural row generation
│   │   ├── PowerUpManager.ts  # Power-up timers
│   │   ├── SaveManager.ts     # localStorage save/load + migration
│   │   ├── Settings.ts        # Settings model + persistence
│   │   ├── Achievements.ts    # Achievement evaluation
│   │   ├── AudioManager.ts    # Web Audio SFX/ambience (browser-coupled)
│   │   └── InputManager.ts    # Input abstraction (browser-coupled)
│   ├── game/
│   │   ├── LaneMath.ts        # Lane ↔ world-X helpers
│   │   └── entities/
│   │       ├── Player.ts      # Buggy: lanes, jump, slide
│   │       └── RunnerEntity.ts# Pooled scrolling obstacle/collectable/power-up
│   ├── scenes/                # Phaser scenes
│   │   ├── BaseScene.ts       # services/palette accessors
│   │   ├── BootScene.ts
│   │   ├── PreloadScene.ts
│   │   ├── MenuScene.ts
│   │   ├── GameScene.ts       # The simulation
│   │   ├── HudScene.ts        # Overlay HUD + touch controls
│   │   ├── PauseScene.ts
│   │   ├── GameOverScene.ts
│   │   └── SettingsScene.ts
│   ├── ui/
│   │   └── UiKit.ts           # Button, panel, heading helpers
│   └── styles/
│       └── main.css           # Page shell + HTML pre-loader
├── tests/                     # Vitest suites (mirror src/systems)
├── docs/                      # This documentation set
│   └── adr/                   # Architecture Decision Records
├── .github/                   # Workflows, templates, dependabot, policies
└── .husky/                    # Git hooks
```

## Conventions

- **One class/system per file**, named after the file.
- Path alias `@/…` maps to `src/…` (configured in `tsconfig`, `vite`, `vitest`).
- Tests mirror the system they cover: `src/systems/Foo.ts` → `tests/foo.test.ts`.
