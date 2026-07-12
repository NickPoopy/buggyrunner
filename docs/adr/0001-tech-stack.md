# ADR-0001: Tech stack — Phaser 3 + TypeScript + Vite

- **Status:** Accepted
- **Date:** 2026-07-12

## Context

We need a polished HTML5 endless runner that runs entirely in the browser, ships
as a static bundle to GitHub Pages, targets 60 FPS on mobile, and is
maintainable long-term. The brief explicitly forbids React, Next.js, Electron and
server-side rendering.

## Decision

- **Phaser 3** as the game engine (Canvas/WebGL, input, arcade physics, scene
  management) — mature, well-documented, purpose-built for 2D games.
- **TypeScript (strict)** for safety and refactorability.
- **Vite** for the dev server and production build — fast HMR, tiny static
  output, first-class TS.
- **Vitest** for unit testing (shares Vite's transform pipeline).

## Consequences

- ➕ Rich engine features out of the box; no custom render loop to maintain.
- ➕ Static output deploys trivially to GitHub Pages / any static host.
- ➕ Excellent DX (HMR, typed APIs, fast tests).
- ➖ Phaser is a large dependency (~340 KB gzipped). Mitigated with a dedicated
  vendor chunk and gzip; acceptable for a game.
- ➖ Phaser's API reserves member names (`data`, `input`) we must avoid shadowing.

## Alternatives considered

- **PixiJS + custom systems** — lighter, but we'd rebuild scene/input/physics.
- **Vanilla Canvas** — smallest, but far more engine code to own and test.
- **Kaboom/Excalibur** — viable, but Phaser is the most battle-tested for this
  genre and matches the brief's preferred stack.
