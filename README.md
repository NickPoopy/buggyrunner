<div align="center">

# 🎮 BuggyRunner

**A broadcast-engineering endless runner set in the service tunnels beneath the Championships.**

Race a rigger's buggy through the underground broadcast infrastructure, dodging
flight cases and forklifts while collecting fibre reels, SFP modules and camera
batteries — before play begins on Centre Court.

[![CI](https://github.com/OWNER/buggyrunner/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/buggyrunner/actions/workflows/ci.yml)
[![Deploy](https://github.com/OWNER/buggyrunner/actions/workflows/deploy.yml/badge.svg)](https://github.com/OWNER/buggyrunner/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ec4b6.svg)](LICENSE)

</div>

---

## ▶️ Play

- **Live (GitHub Pages):** `https://OWNER.github.io/buggyrunner/`
- **Locally:** `npm install && npm run dev`

> Replace `OWNER` with your GitHub username/org once the repo is published.

## ✨ Features

- **Endless procedurally-generated runs** with fair, seeded obstacle layouts
- **Three game modes** — Endless, a seeded **Daily Challenge**, and **Practice**
- **Lane-based movement** — switch lanes, jump obstacles, slide under hazards
- **Combo scoring** with a rising multiplier and perfect-dodge bonuses
- **Power-ups** — Cable Magnet, Shield, Double Score, Turbo Buggy, Slow Motion
- **Six themed environments** from the Central Patch Room to the Generator Plant
- **Progression** — high scores, lifetime stats, achievements and unlockable skins
- **Full broadcast flavour** — "PTP Locked", "Reference Lost", "Cable Goblin"…
- **Plays everywhere** — desktop keyboard, touch controls, and gamepad
- **Accessible** — colour-blind & high-contrast palettes, reduced motion, UI scaling
- **Zero binary assets** — every texture is generated procedurally; audio is
  synthesised with the Web Audio API. The whole game is a tiny static bundle.

## 🎯 Controls

| Action | Keyboard          | Touch                 | Gamepad          |
| ------ | ----------------- | --------------------- | ---------------- |
| Left   | ← / A             | Swipe left / ◀ button | D-pad ← / stick  |
| Right  | → / D             | Swipe right / ▶ button| D-pad → / stick  |
| Jump   | ↑ / W / Space     | Swipe up / tap / ▲    | A / D-pad ↑      |
| Slide  | ↓ / S             | Swipe down / ▼        | B / D-pad ↓      |
| Pause  | Esc / P           | ❚❚ button             | Start            |

On-screen touch controls appear automatically on touch devices and can be forced
on or off in **Settings**.

## 🚀 Quick start

```bash
# Requires Node.js 20+
npm install       # install dependencies
npm run dev       # dev server with hot reload → http://localhost:5173
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build
npm run check     # format check + lint + typecheck + tests (the CI gate)
```

## 🧱 Tech stack

| Concern       | Choice                                             |
| ------------- | -------------------------------------------------- |
| Engine        | [Phaser 3](https://phaser.io/) (Canvas/WebGL)      |
| Language      | TypeScript (strict)                                |
| Build tool    | [Vite](https://vitejs.dev/)                        |
| Tests         | [Vitest](https://vitest.dev/) + jsdom              |
| Lint / format | ESLint + Prettier                                  |
| Hooks         | Husky + lint-staged + commitlint                   |
| CI/CD         | GitHub Actions → GitHub Pages                      |

No backend. No server-side rendering. No React. Pure static browser game.

## 📚 Documentation

| Document | Description |
| -------- | ----------- |
| [Game Design](docs/GAME_DESIGN.md) | The GDD — pillars, mechanics, content, progression |
| [Technical Design](docs/TECHNICAL_DESIGN.md) | Systems, data flow, performance strategy |
| [Architecture](docs/ARCHITECTURE.md) | High-level structure and patterns |
| [Folder Structure](docs/FOLDER_STRUCTURE.md) | Where everything lives |
| [Developer Guide](docs/DEVELOPER_GUIDE.md) | Common tasks & how to extend the game |
| [Coding Standards](docs/CODING_STANDARDS.md) | Conventions we follow |
| [Testing Guide](docs/TESTING.md) | Test strategy and how to run/write tests |
| [Asset Guide](docs/ASSET_GUIDE.md) | The procedural texture & audio pipeline |
| [Deployment Guide](docs/DEPLOYMENT.md) | How the game ships to GitHub Pages |
| [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) | What's next |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Fixes for common issues |
| [ADRs](docs/adr/) | Architecture Decision Records |
| [Changelog](CHANGELOG.md) | Release history |

## 🤝 Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and our
[Code of Conduct](CODE_OF_CONDUCT.md). Please use
[Conventional Commits](https://www.conventionalcommits.org/) and ensure
`npm run check` passes.

## 📄 License

[MIT](LICENSE) © 2026 BuggyRunner Studio.

> BuggyRunner is an original, unofficial fan project celebrating broadcast
> engineering. It is not affiliated with, endorsed by, or associated with any
> tennis championship, venue, or broadcaster. All references are affectionate
> and generic.
