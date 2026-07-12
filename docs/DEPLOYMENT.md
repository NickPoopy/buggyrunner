# Deployment Guide

BuggyRunner is a static site. It builds to `dist/` and is served from GitHub
Pages. Deployment is fully automated and gated on the quality checks.

## Automated deployment (recommended)

The [`deploy.yml`](../.github/workflows/deploy.yml) workflow runs on every push
to `main`:

1. **verify** — re-runs the full quality gate (format, lint, typecheck, tests).
   The site is never published if any check fails.
2. **build** — builds with `BASE_PATH=/<repo-name>/` so asset URLs resolve under
   the Pages subpath, and uploads the Pages artifact.
3. **deploy** — publishes to the `github-pages` environment.

### One-time repository setup

1. Push the repo to GitHub.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. (Recommended) Protect `main`: require the **CI** workflow to pass before
   merge. See [branch protection](#branch-protection-recommendations).

After the first successful run the game is live at
`https://<owner>.github.io/<repo>/`.

## Manual / local build

```bash
npm run build     # → dist/
npm run preview   # serve dist/ locally to sanity-check
```

To build for a subpath locally (as Pages does):

```bash
BASE_PATH=/buggyrunner/ npm run build
```

## The `base` path explained

`vite.config.ts` reads `BASE_PATH` (default `/`). GitHub Pages serves project
sites from `/<repo>/`, so the deploy workflow sets `BASE_PATH` to the repo name.
`public/.nojekyll` prevents Jekyll from mangling asset paths.

## Deploying elsewhere (Netlify, Cloudflare Pages, S3, itch.io)

Any static host works. Build with the correct base:

- Served from a domain root → `npm run build` (default base `/`).
- Served from a subfolder → `BASE_PATH=/subfolder/ npm run build`.

Upload the contents of `dist/`.

## Branch protection recommendations

- Require pull requests before merging to `main`.
- Require the **CI / Lint · Typecheck · Test · Build** check to pass.
- Require branches to be up to date before merging.
- Dismiss stale approvals on new commits.

## Rollback

Pages serves the last successful deployment. To roll back, revert the offending
commit on `main` (CI + deploy re-run), or re-run the deploy workflow from a known
-good commit via **Actions → Deploy → Run workflow**.
