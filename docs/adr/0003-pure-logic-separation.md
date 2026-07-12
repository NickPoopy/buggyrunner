# ADR-0003: Separate pure logic from rendering; inject seeded randomness

- **Status:** Accepted
- **Date:** 2026-07-12

## Context

Game code is notoriously hard to test because logic is entangled with rendering
and global randomness. We want high-confidence tests, a reproducible Daily
Challenge, and provable fairness (no unavoidable deaths).

## Decision

1. Put all decision-making logic in dependency-free modules under `src/systems`
   (scoring, spawning, difficulty, power-up timers, save, settings,
   achievements). Rendering/side-effects stay in `src/scenes` and
   `src/game/entities`.
2. **Inject a seeded `Rng`** (mulberry32) into any system that needs randomness;
   never call `Math.random()` in gameplay logic.
3. Communicate results to the UI through a typed `EventBus`, not direct reads.

## Consequences

- ➕ 67 fast, deterministic unit tests without a browser.
- ➕ Daily Challenge is reproducible (date-seeded) for all players.
- ➕ Fairness is a unit-tested invariant (`spawner.test.ts` asserts every row is
  survivable and tier-gated).
- ➕ UI is swappable/decoupled from the simulation.
- ➖ A little extra indirection (events, injected RNG) versus inlining.
- ➖ Browser-coupled modules (audio/input/textures) are excluded from coverage and
  rely on build + e2e/manual smoke instead.

## Notes

This is the project's most important structural rule; keep new logic pure and
tested, and keep scenes thin.
