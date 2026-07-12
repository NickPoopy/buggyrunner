# Coding Standards

## Language & style

- **TypeScript strict mode.** No implicit `any`; `any` requires justification.
- **Prettier** is the single source of truth for formatting (2-space indent,
  single quotes, trailing commas, 80-col). Do not hand-format.
- **ESLint** runs with **zero warnings** allowed in CI. `eqeqeq`, `prefer-const`
  and no-unused (with `_` escape) are enforced.
- Prefer `const`; avoid mutation where a pure transform reads clearly.

## Architecture rules

1. **Logic vs rendering.** Decision-making logic goes in `src/systems` and must
   be unit-tested. Rendering/side-effects go in `src/scenes` and
   `src/game/entities`.
2. **No `Math.random()` in gameplay logic.** Inject a seeded `Rng` so runs are
   reproducible and testable.
3. **Configuration over constants.** Numbers that tune feel live in
   `config/Balance.ts`; content lives in `config/Content.ts`.
4. **Decouple via events.** UI reacts to `EventBus` events; it does not read
   simulation internals.
5. **No new binary assets** without discussion — the project is proudly
   asset-free (procedural textures + synthesised audio).

## Naming

- Files and classes: `PascalCase` matching the file (`ScoreSystem.ts`).
- Functions/variables: `camelCase`. Constants objects: `PascalCase` singletons
  (`Balance`, `Palettes`).
- Scene keys via `SceneKeys`; never inline scene-name strings.
- Avoid shadowing Phaser members (`data`, `input`, `width`, `height`).

## Comments

- Explain **why**, not **what**. Document non-obvious invariants (e.g. the
  spawner's fairness guarantee) and public system contracts with short JSDoc.
- Keep comment density consistent with the surrounding file.

## Tests

- Every pure system change ships with a test.
- Tests are deterministic (seed the `Rng`); no reliance on wall-clock or network.
- Mirror file names: `tests/<system>.test.ts`.

## Commits & branches

- [Conventional Commits](https://www.conventionalcommits.org/): `type(scope):
  subject`. Enforced by commitlint on commit.
- Branch names: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
- Husky + lint-staged auto-fix and format staged files pre-commit.

## Definition of Done

- [ ] Feature works on desktop **and** a touch viewport.
- [ ] `npm run check` passes; `npm run build` succeeds.
- [ ] New logic covered by tests.
- [ ] Docs/CHANGELOG updated where relevant.
