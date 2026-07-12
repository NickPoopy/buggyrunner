# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Real audio stems and richer dynamic music layers
- Additional themed environments and obstacle variety
- Leaderboards via optional static hosting
- Gamepad rumble and additional remap options

## [0.1.0] — 2026-07-12

The first playable release: a complete vertical slice of BuggyRunner.

### Added

- **Core gameplay** — three-lane endless runner with jump, slide and lane
  switching, manual jump physics, and object-pooled world entities.
- **Procedural spawning** — seeded, fairness-guaranteed obstacle/collectable/
  power-up generation with a rising difficulty curve.
- **Scoring** — distance points, chained-collectable combo multiplier, and
  perfect-dodge bonuses.
- **Power-ups** — Cable Magnet, Temporary Shield, Double Score, Turbo Buggy and
  Slow Motion, each with HUD timers.
- **Game modes** — Endless, seeded Daily Challenge, and Practice (no-fail).
- **Six themed environments** with smooth transitions and system-chatter humour.
- **Meta systems** — local save (profile, high scores, achievements, skins),
  10 achievements, unlockable cosmetic skins.
- **UI** — main menu, HUD, pause, game-over report, and a settings screen.
- **Input** — keyboard, touch (swipe + on-screen pad), and gamepad support.
- **Accessibility** — colour-blind and high-contrast palettes, reduced-motion,
  screen-shake toggle, UI scaling, and volume/mute controls.
- **Audio** — fully synthesised SFX and ambient drone via the Web Audio API.
- **Procedural art** — all textures generated at runtime; no binary assets.
- **Tooling** — Vite, TypeScript strict, ESLint, Prettier, Husky, lint-staged,
  commitlint.
- **Tests** — 67 Vitest unit tests covering all pure logic systems.
- **CI/CD** — GitHub Actions quality gate and automated GitHub Pages deployment.
- **Documentation** — GDD, TDD, architecture, guides, ADRs and more.

[Unreleased]: https://github.com/OWNER/buggyrunner/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/OWNER/buggyrunner/releases/tag/v0.1.0
