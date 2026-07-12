# Troubleshooting

## Development

### `npm run dev` shows a blank page

- Check the browser console. The game mounts into `#game-root`; if it's missing
  the console throws. Ensure `index.html` is intact.
- Make sure WebGL/Canvas is available (very old browsers or headless contexts
  may not render).

### Type errors about `data` / `input` / `width`

Phaser reserves these members on scenes and game objects. Don't add fields with
those names — the project uses `payload`, `result`, `inputMgr` instead.

### `Cannot find type definition file for 'node'`

Run `npm install` (adds `@types/node`). Config files (`vite.config.ts`,
`vitest.config.ts`) need Node types.

### ESLint fails in CI but not locally

CI enforces **zero warnings** (`--max-warnings=0`). Run `npm run lint` locally;
fix warnings or run `npm run lint:fix`.

## Gameplay / runtime

### No sound

- Audio unlocks on the **first user gesture** (browser autoplay policy) — click
  or press a key. If still silent, check **Settings**: master/SFX volume and mute.
- Some browsers block audio in background tabs; the loop also sleeps when hidden.

### Touch controls don't appear (or appear on desktop)

They auto-detect touch capability. Override via **Settings → Touch Controls**
(`auto` / `on` / `off`).

### Progress didn't save

- Private/incognito windows and sandboxed iframes may block `localStorage`. The
  game falls back to in-memory storage (progress lasts only for the session).
- Reset intentionally via **Settings → Reset Save**.

### The game feels too fast/slow or too hard

All pacing lives in `src/config/Balance.ts` — adjust `speed`, `spawn`,
`difficulty` and `score`.

## Deployment

### Pages deploys but assets 404

The base path is wrong. The deploy workflow sets `BASE_PATH=/<repo>/`. For manual
builds served from a subfolder, build with `BASE_PATH=/subfolder/ npm run build`.
Ensure `public/.nojekyll` is present.

### Deploy workflow doesn't run

- **Settings → Pages → Source** must be **GitHub Actions**.
- The workflow triggers on push to `main` (or run it manually via
  **Actions → Deploy → Run workflow**).

### CI blocks my merge

That's by design — the quality gate must pass. Run `npm run check && npm run
build` locally to reproduce and fix before pushing.
