# ADR-0002: Procedural textures and synthesised audio

- **Status:** Accepted
- **Date:** 2026-07-12

## Context

The game needs art and sound, but we want a tiny bundle, no asset-licensing
burden, no third-party runtime requests (important for a strict, self-contained
static deploy), and fast iteration on content.

## Decision

Generate **all textures at runtime** with Phaser `Graphics`
(`core/TextureFactory.ts`) and **synthesise all audio** with the Web Audio API
(`systems/AudioManager.ts`). No binary media files are shipped.

Obstacle silhouettes deliberately encode their clearance (low block = jump,
overhead beam = slide, full column = switch) so hazards are readable instantly.

## Consequences

- ➕ Bundle contains no media; load is fast; licensing is trivial (code-only).
- ➕ New content (obstacles/collectables/power-ups) auto-generates matching art
  from colour data — pure config changes.
- ➕ No CDN/font/image requests — plays offline and satisfies strict CSP-style
  hosting.
- ➖ Art style is geometric/stylised rather than illustrated.
- ➖ Fine visual detail is limited.

## Migration path

`PreloadScene.preload()` is reserved for future `this.load.*` calls. Real
images/atlases/audio can be introduced later and swapped in behind the existing
`TextureKeys`/`SOUNDS` indirection without touching gameplay code.
