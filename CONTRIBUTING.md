# Contributing to BuggyRunner

Thanks for your interest in improving BuggyRunner! This guide covers everything
you need to get productive quickly.

## Prerequisites

- **Node.js 20+** and npm 10+
- A modern browser for manual testing

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server at http://localhost:5173
```

## Project layout

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and
[`docs/FOLDER_STRUCTURE.md`](docs/FOLDER_STRUCTURE.md) for a full tour. In short:

- `src/config` — configuration-driven tuning and content (no engine code)
- `src/core` — framework glue: services, events, textures, types
- `src/systems` — **pure, unit-tested** game logic (score, spawn, save, etc.)
- `src/game` — gameplay entities and math
- `src/scenes` — Phaser scenes (rendering + orchestration)
- `tests` — Vitest suites for the pure systems

## Quality gate

Before opening a PR, make sure the full gate passes:

```bash
npm run check    # format:check + lint + typecheck + test
npm run build    # production build must succeed
```

Individual commands:

| Command                 | Purpose                          |
| ----------------------- | -------------------------------- |
| `npm run lint`          | ESLint (zero warnings enforced)  |
| `npm run format`        | Auto-format with Prettier        |
| `npm run typecheck`     | `tsc --noEmit`                   |
| `npm run test`          | Run the unit tests               |
| `npm run test:coverage` | Tests + coverage thresholds      |

Git hooks (Husky + lint-staged) run formatting/linting on staged files and
validate your commit message on commit.

## Coding standards

See [`docs/CODING_STANDARDS.md`](docs/CODING_STANDARDS.md). Highlights:

- **TypeScript strict mode** — no `any` without a good reason.
- Keep **game logic pure and testable**; put it in `src/systems` and cover it.
- Rendering/side-effects live in scenes and entities.
- Prefer configuration in `src/config` over hard-coded constants.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(gameplay): add cable-magnet power-up
fix(hud): correct combo meter alignment on tablets
docs(readme): document daily-challenge mode
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`,
`build`, `ci`, `chore`, `revert`.

## Adding content

New obstacles, collectables, power-ups, themes and achievements are pure data —
add them to [`src/config/Content.ts`](src/config/Content.ts) and a matching
texture is generated automatically. See
[`docs/ASSET_GUIDE.md`](docs/ASSET_GUIDE.md).

## Pull requests

1. Fork and branch from `main` (`feat/…`, `fix/…`).
2. Keep PRs focused and small where possible.
3. Fill in the PR template and link related issues.
4. Ensure CI is green.

By contributing you agree that your work is licensed under the project's
[MIT License](LICENSE).
