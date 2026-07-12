# Product Backlog

Prioritised, actionable items. Status: 🔲 todo · 🟡 in progress · ✅ done.
See [ROADMAP.md](ROADMAP.md) for themes and [risks](#risk-register) /
[tech debt](#technical-debt-register) below.

## Gameplay

- 🔲 Multi-row obstacle set-pieces (coordinated patterns across several rows).
- 🔲 Near-miss detection with a small score bonus + slow-zoom feedback.
- 🔲 Coin-line "cable runs" that arc across lanes to reward lane changes.
- 🔲 First-run tutorial overlay teaching jump/slide/switch.
- 🔲 Difficulty "rest beats" — brief calm stretches after intense sections.

## UI / UX

- 🔲 Landscape layout variant (currently letterboxed portrait).
- 🔲 Stats screen: lifetime profile + high-score table + daily history.
- 🔲 Achievements gallery with locked/unlocked states.
- 🔲 Skin selection screen (data + unlocks already exist).
- 🔲 Settings: input remapping UI.

## Audio

- 🔲 Dynamic music layers by tier/speed.
- 🔲 Optional real SFX stems with graceful fallback to synthesis.

## Accessibility

- 🔲 Protanopia/tritanopia palettes (deuteranopia + high-contrast exist).
- 🔲 Larger-hit-area touch mode.
- 🔲 On-screen text-size independent of UI scale.

## Performance / QA

- 🔲 Headless FPS benchmark in CI.
- 🔲 Playwright e2e smoke tests.
- 🔲 Bundle-size budget + dead-code/duplicate-code reports.
- 🔲 Lighthouse CI (PWA/perf/accessibility scores).

## Tech / DX

- 🔲 Split `GameScene` into smaller collaborators (spawn director, FX, camera).
- 🔲 Extract a `Clearance` rules module shared by `Spawner` and `GameScene`.
- 🔲 Storybook-like harness to preview generated textures.

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
| ---- | ---------- | ------ | ---------- |
| Phaser bundle size hurts load on slow mobile | Med | Med | Vendor chunk + gzip (~340 KB); consider code-split menu vs game |
| Portrait-only layout limits desktop appeal | Med | Low | Landscape layout on roadmap (v0.2) |
| Web Audio autoplay quirks across browsers | Low | Low | Lazy unlock on first gesture; mute-safe |
| Procedural art perceived as too simple | Med | Med | Art pass planned (v0.2); readable-by-design silhouettes |
| localStorage disabled/full | Low | Low | In-memory fallback; try/catch on all writes |

## Technical Debt Register

| Item | Notes |
| ---- | ----- |
| `GameScene` is large | Orchestrates spawn/FX/camera/scoring; split planned |
| Clearance logic duplicated conceptually | Rules live in both `Spawner` and `GameScene`; extract |
| No e2e coverage of scenes | Relying on build + manual smoke; Playwright planned |
| Coverage excludes browser-coupled modules | Acceptable; add e2e to compensate |
