# Asset Guide

BuggyRunner ships with **no binary media**. Every visual is generated at runtime
and every sound is synthesised. This keeps the bundle tiny, the licence clean,
and the pipeline dependency-free.

## Textures (procedural)

`src/core/TextureFactory.ts` draws each sprite with Phaser `Graphics` during
`PreloadScene.create()` and caches it in the texture manager under a stable key
from `TextureKeys`.

- **Player** — a stylised hi-vis buggy with helmet, wheels and a reflective strip.
- **Obstacles** — silhouette encodes clearance: low block (`jump`), overhead beam
  (`slide`), full column (`switch`), so hazards are readable at a glance.
- **Collectables** — concentric "cable reel" discs; rare items get a white ring.
- **Power-ups** — glowing hex badges tinted by the power-up's colour.
- **Backgrounds** — `bg-floor` / `bg-wall` tiles are generated in `GameScene` and
  scrolled via `TileSprite.tilePositionY`, re-tinted per theme.
- **Particles** — a small square (`particle`) and dot (`spark`) for bursts.

### Adding art for new content

You usually **don't**: adding a collectable/obstacle/power-up to
`config/Content.ts` auto-generates a matching texture from its `color`/`accent`.
To customise a shape, extend the relevant loop in `TextureFactory.ts`.

### Replacing procedural art with real assets (future)

`PreloadScene.preload()` is the intended home for `this.load.*` calls. Load
images/atlases there and swap the `TextureKeys` lookups; the rest of the game is
agnostic to how a texture was produced.

## Audio (synthesised)

`src/systems/AudioManager.ts` uses the Web Audio API:

- Each SFX is a short oscillator with a frequency sweep and an
  attack/decay envelope (`SOUNDS` table) — jump, slide, switch, collect, rare,
  power-up, hit, shield, menu, select, countdown, go, achievement.
- Ambience is a 3-oscillator low drone.
- A master gain node applies master volume & mute; music/SFX have their own
  levels. The context is created lazily on first user gesture (autoplay policy).

### Adding a sound

Add an entry to the `SOUNDS` table and a matching name to the `SoundName` union,
then call `services.audio.play('yourSound')`.

## Fonts

The UI uses a system monospace stack (`Consolas, "SF Mono", "Roboto Mono",
monospace`) for a broadcast-equipment feel — no web-font download.

## Licensing

Because there are no third-party media assets, the project carries no asset
licences beyond the code's MIT licence.
