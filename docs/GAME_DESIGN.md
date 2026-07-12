# BuggyRunner — Game Design Document

## 1. Vision

BuggyRunner is a fast, replayable HTML5 endless runner that celebrates the world
of live broadcast engineering. The player is a **rigger** racing a buggy through
the underground service tunnels beneath a major tennis championship, delivering
cable from the Central Patch Room to courts and compounds before play begins.

The tone is energetic and affectionate, packed with in-jokes that broadcast
professionals will recognise ("PTP Locked", "Reference Lost", "Cable Goblin").

## 2. Design Pillars

1. **Instantly playable, gradually deep.** One-thumb controls; mastery through
   combos, power-up timing and route reading.
2. **Fair by construction.** Procedural generation always leaves a survivable
   path — deaths feel earned, never cheap.
3. **Authentic flavour.** Every collectable, hazard and quip is drawn from real
   broadcast engineering.
4. **Runs anywhere.** Desktop, mobile and tablet; keyboard, touch and gamepad;
   a tiny static bundle with no backend.
5. **Accessible to all.** Colour-blind palettes, high contrast, reduced motion,
   scalable UI.

## 3. Core Loop

```
Run → dodge & collect → build combo → grab power-ups → push distance
   → crash → see score & stats → unlock/achieve → run again (beat PB)
```

A session is short (30s–3min), encouraging "one more go".

## 4. Mechanics

### Movement

- The buggy auto-runs "into the screen"; the world scrolls towards the player.
- **Three lanes.** Left/right switches lanes with a quick lerp.
- **Jump** clears low hazards (cable drums, flight cases, floor panels, leaks).
- **Slide** passes under overhead hazards (truss, cable bridges).
- **Switch-only** hazards (barriers, racks, forklifts, trolleys) fill a lane
  fully and must be avoided by changing lanes.

### Speed & difficulty

- World speed starts at 360 px/s and accelerates ~7.5 px/s each second up to a
  980 px/s cap.
- Difficulty is tiered by distance (one tier per 220 m, capped at 12).
- Higher tiers shrink spawn gaps and unlock more dangerous hazards.
- The first few tiers guarantee at least one entirely empty lane.

### Scoring

- **Distance:** 1 point per metre.
- **Collectables:** base value × combo multiplier.
- **Combo:** each pickup grows the combo; every 5 adds +0.5× (cap 8×). The combo
  decays after 4 s without a pickup, and resets on a hit.
- **Perfect dodge:** +25 for surviving an obstacle in your own lane.
- **Double Score** power-up doubles all points while active.

### Power-ups

| Power-up | Effect | Duration |
| -------- | ------ | -------- |
| Cable Magnet | Pulls nearby collectables to the player | 8 s |
| Temporary Shield | Absorbs one collision | 10 s (or until used) |
| Double Score | 2× all points | 8 s |
| Turbo Buggy | Faster + invulnerable | 5 s |
| Slow Motion | Slows the world | 6 s |

## 5. Content

### Collectables

Fibre Reel, SDI Cable, Triax, Patch Lead, SFP Module★, Camera Battery★, Talkback
Beltpack★, Lens Cloth, Engineering Toolkit★ (★ = rare, higher value).

### Obstacles

Cable Drum, Flight Case, Open Floor Panel, Engineer w/ Truss, Cable Bridge,
Temporary Barrier, Patch Rack, Forklift, Water Leak, Equipment Trolley.

### Environments (themes)

Central Patch Room → Fibre Distribution Tunnel → Centre Court Tunnel →
Broadcast Compound → Technical Operations Centre → Generator Plant. Themes change
by distance with a colour re-tint and a light flash.

## 6. Game Modes

- **Endless** — the default; random seed each run.
- **Daily Challenge** — a seed derived from the date, identical for all players
  that day; best score is stored per date.
- **Practice** — no-fail mode for learning; collisions break combo but don't end
  the run.

## 7. Progression & Meta

- **High scores** — top 10 stored locally.
- **Profile stats** — runs, total score/distance/collectables, best combo,
  playtime.
- **Achievements** — 10 milestones (distance, combo, score, lifetime totals).
- **Skins** — cosmetic buggy colours unlocked by lifetime score.

## 8. Audio

Fully synthesised via the Web Audio API: distinct SFX for jump, slide, switch,
collect, rare pickup, power-up, hit, shield, menu, countdown and achievements,
plus a low ambient tunnel drone. Respects master/music/SFX volume and mute.

## 9. Accessibility

Colour-blind (deuteranopia-safe) and high-contrast palettes; reduced-motion
(disables particles/shake); screen-shake toggle; UI scaling (0.8×–1.4×);
remappable-friendly input abstraction; monospace, high-legibility UI font.

## 10. Success Criteria

- 60 FPS on mid-range mobile.
- A first-time player understands the controls within one run.
- No unavoidable deaths across thousands of generated rows (unit-tested).
- Full run playable end-to-end on desktop and touch.
