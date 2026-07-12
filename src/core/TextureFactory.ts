import Phaser from 'phaser';
import { Collectables, Obstacles, PowerUps } from '@/config/Content';
import type { CollectableDef, ObstacleDef } from '@/core/types';
import {
  shade,
  poly,
  tri,
  facetBox,
  facetCylinder,
  facetTorus,
} from '@/core/art/LowPoly';

/**
 * Generates every game texture procedurally with Phaser Graphics so the build
 * ships with no binary image assets. Sprites use a flat-shaded, faceted
 * "low-poly" look (see {@link '@/core/art/LowPoly'}). Textures are drawn once at
 * preload and cached in the Phaser texture manager.
 */
export const TextureKeys = {
  player: 'tex-player',
  shadow: 'tex-shadow',
  particle: 'tex-particle',
  spark: 'tex-spark',
  obstacle: (id: string) => `tex-obs-${id}`,
  collectable: (id: string) => `tex-col-${id}`,
  powerup: (id: string) => `tex-pow-${id}`,
} as const;

type G = Phaser.GameObjects.Graphics;
type ArrowDir = 'up' | 'down' | 'left' | 'right';

/** Clearance colour language: amber = jump, cyan = slide, red = switch. */
const CLEARANCE_COLOR: Record<string, number> = {
  jump: 0xffb703,
  slide: 0x4cc9f0,
  switch: 0xff4d6d,
};

/** Draw a bold directional arrow — the clearance cue. */
function arrow(
  g: G,
  cx: number,
  cy: number,
  s: number,
  color: number,
  dir: ArrowDir,
): void {
  g.fillStyle(color, 1);
  if (dir === 'up') {
    g.fillTriangle(
      cx - s,
      cy + s * 0.35,
      cx + s,
      cy + s * 0.35,
      cx,
      cy - s * 0.8,
    );
    g.fillRect(cx - s * 0.3, cy + s * 0.2, s * 0.6, s * 0.75);
  } else if (dir === 'down') {
    g.fillTriangle(
      cx - s,
      cy - s * 0.35,
      cx + s,
      cy - s * 0.35,
      cx,
      cy + s * 0.8,
    );
    g.fillRect(cx - s * 0.3, cy - s * 0.95, s * 0.6, s * 0.75);
  } else if (dir === 'left') {
    g.fillTriangle(
      cx + s * 0.35,
      cy - s,
      cx + s * 0.35,
      cy + s,
      cx - s * 0.8,
      cy,
    );
  } else {
    g.fillTriangle(
      cx - s * 0.35,
      cy - s,
      cx - s * 0.35,
      cy + s,
      cx + s * 0.8,
      cy,
    );
  }
}

const SKIN = 0xf1c9a5;
const SKIN_DARK = 0xe0b58c;

// ---------------------------------------------------------------------------
// Player: Safe Sam riding the rigger buggy
// ---------------------------------------------------------------------------
function drawPlayer(g: G): void {
  g.clear();
  g.fillStyle(0x000000, 0.001);
  g.fillRect(0, 0, 96, 120); // keep full-size frame

  // Wheels.
  g.fillStyle(0x0a0e14, 1);
  g.fillCircle(24, 106, 13);
  g.fillCircle(72, 106, 13);
  g.fillStyle(0x3a4658, 1);
  g.fillCircle(24, 106, 6);
  g.fillCircle(72, 106, 6);

  // Buggy chassis (faceted).
  poly(
    g,
    [
      [10, 102],
      [86, 102],
      [80, 84],
      [16, 84],
    ],
    0x1b2430,
  );
  poly(
    g,
    [
      [16, 84],
      [80, 84],
      [80, 80],
      [16, 80],
    ],
    shade(0x1b2430, 1.6),
  );
  poly(
    g,
    [
      [80, 84],
      [93, 92],
      [88, 102],
      [80, 102],
    ],
    shade(0x1b2430, 0.7),
  );
  g.fillStyle(0xffd166, 1);
  g.fillRect(16, 94, 64, 5); // hi-vis chassis stripe

  const vest = 0xffe14d;
  // Arms gripping the wheel.
  poly(
    g,
    [
      [30, 84],
      [22, 74],
      [28, 69],
      [35, 79],
    ],
    shade(vest, 0.9),
  );
  poly(
    g,
    [
      [66, 84],
      [74, 74],
      [68, 69],
      [61, 79],
    ],
    shade(vest, 0.9),
  );

  // Hi-vis vest torso.
  poly(
    g,
    [
      [31, 86],
      [65, 86],
      [61, 54],
      [35, 54],
    ],
    vest,
  );
  poly(
    g,
    [
      [35, 54],
      [61, 54],
      [59, 50],
      [37, 50],
    ],
    shade(vest, 1.25),
  );
  g.fillStyle(0xcfd6de, 1);
  poly(
    g,
    [
      [35, 70],
      [61, 70],
      [61, 74],
      [35, 74],
    ],
    0xcfd6de,
  ); // reflective band
  g.fillStyle(0x2b2d42, 1);
  g.fillRect(47, 54, 2, 32); // zip

  // Neck + head.
  g.fillStyle(SKIN_DARK, 1);
  g.fillRect(43, 47, 10, 8);
  poly(
    g,
    [
      [37, 47],
      [59, 47],
      [57, 27],
      [39, 27],
    ],
    SKIN,
  );
  poly(
    g,
    [
      [39, 27],
      [57, 27],
      [48, 21],
    ],
    shade(SKIN, 1.18),
  ); // forehead facet
  g.fillStyle(SKIN, 1);
  g.fillCircle(37, 39, 3);
  g.fillCircle(59, 39, 3); // ears

  // Big grin.
  g.fillStyle(0xffffff, 1);
  poly(
    g,
    [
      [42, 41],
      [54, 41],
      [52, 45],
      [44, 45],
    ],
    0xffffff,
  );

  // Safety glasses.
  g.fillStyle(0x1b2430, 1);
  g.fillRect(38, 33, 20, 3);
  g.fillStyle(0x33506a, 0.92);
  g.fillCircle(43, 35, 5);
  g.fillCircle(53, 35, 5);
  g.fillStyle(0xbfe0ff, 0.8);
  g.fillCircle(44, 34, 2);
  g.fillCircle(54, 34, 2);

  // Friendly eyebrows.
  g.fillStyle(0x3a2b1c, 1);
  g.fillRect(39, 30, 7, 2);
  g.fillRect(50, 30, 7, 2);

  // White hard hat.
  g.fillStyle(0xf2f4f7, 1);
  poly(
    g,
    [
      [34, 27],
      [62, 27],
      [58, 15],
      [38, 15],
    ],
    0xf2f4f7,
  );
  g.fillStyle(shade(0xf2f4f7, 0.85), 1);
  g.fillRect(33, 26, 30, 3); // brim
  g.fillStyle(0xffffff, 1);
  poly(
    g,
    [
      [41, 15],
      [55, 15],
      [50, 9],
      [46, 9],
    ],
    0xffffff,
  ); // ridge

  // NEP-style colour-wheel emblem.
  const wheel = [0xff4d4d, 0xffb703, 0xffe14d, 0x4cc9f0, 0x2ec4b6, 0x9d4edd];
  const ex = 48;
  const ey = 20;
  const er = 5;
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
    tri(
      g,
      [ex, ey],
      [ex + Math.cos(a0) * er, ey + Math.sin(a0) * er],
      [ex + Math.cos(a1) * er, ey + Math.sin(a1) * er],
      wheel[i],
    );
  }

  g.generateTexture(TextureKeys.player, 96, 120);
}

// ---------------------------------------------------------------------------
// Obstacles
// ---------------------------------------------------------------------------
// A broadcast cable reel, viewed face-on: a chrome tubular frame with spokes,
// wound with black coax and a bright red hub — modelled on a real cable drum.
function drawDrum(g: G, _o: ObstacleDef, w: number, h: number): void {
  const cx = w / 2;
  const cy = h - 40;
  const rx = 37;
  const ry = 39;
  const chrome = 0x9aa7b4;

  // Far hoop for depth.
  g.fillStyle(shade(chrome, 0.6), 1);
  g.fillEllipse(cx + 7, cy - 6, rx * 2, ry * 2);
  // Near chrome frame (two-tone facet).
  g.fillStyle(chrome, 1);
  g.fillEllipse(cx, cy, rx * 2, ry * 2);
  g.fillStyle(shade(chrome, 0.78), 1);
  g.fillEllipse(cx + 3, cy + 4, rx * 2 - 6, ry * 2 - 6);
  g.fillStyle(shade(chrome, 1.25), 1);
  g.fillEllipse(cx - 4, cy - 5, rx * 2 - 20, ry * 2 - 20);

  // Wound black cable filling the drum.
  g.fillStyle(0x15171d, 1);
  g.fillEllipse(cx, cy, rx * 2 - 18, ry * 2 - 18);
  g.lineStyle(2, 0x2c313b, 1);
  for (let k = 1; k <= 5; k++) {
    const s = k / 6;
    g.strokeEllipse(cx, cy, (rx * 2 - 18) * s, (ry * 2 - 18) * s);
  }

  // Chrome spokes / frame struts.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    const ox = Math.cos(a);
    const oy = Math.sin(a);
    poly(
      g,
      [
        [cx - oy * 3, cy + ox * 3],
        [cx + oy * 3, cy - ox * 3],
        [cx + ox * (rx - 3), cy + oy * (ry - 3)],
      ],
      shade(chrome, 1.15),
    );
  }

  // Red hub + crank knob.
  g.fillStyle(0xb01620, 1);
  g.fillCircle(cx, cy, 11);
  g.fillStyle(0xff4d4d, 1);
  g.fillCircle(cx - 2, cy - 2, 7);
  g.fillStyle(0x6e0d13, 1);
  g.fillCircle(cx, cy, 3);
  g.fillStyle(0xd11f2a, 1);
  g.fillCircle(cx + 14, cy - 6, 4);
}

function drawCase(g: G, o: ObstacleDef, w: number, h: number): void {
  const body = o.color;
  const topY = h - 54;
  const botY = h - 8;
  poly(
    g,
    [
      [18, botY],
      [w - 18, botY],
      [w - 22, topY],
      [22, topY],
    ],
    body,
  );
  poly(
    g,
    [
      [22, topY],
      [w - 22, topY],
      [w - 26, topY - 10],
      [26, topY - 10],
    ],
    shade(body, 1.35),
  );
  g.fillStyle(o.accent, 1);
  g.fillRect(18, topY, 9, botY - topY);
  g.fillRect(w - 27, topY, 9, botY - topY);
  g.fillStyle(0xcfd6de, 1);
  g.fillRect(w / 2 - 12, topY + 14, 24, 7); // latch
  g.fillStyle(shade(body, 0.6), 1);
  g.fillRect(18, botY - 4, w - 36, 4);
}

function drawDesk(g: G, o: ObstacleDef, w: number, h: number): void {
  const body = o.color;
  // Legs (the slide gap is between them).
  g.fillStyle(shade(body, 0.65), 1);
  g.fillRect(24, h - 58, 9, 50);
  g.fillRect(w - 33, h - 58, 9, 50);
  // Desktop slab.
  poly(
    g,
    [
      [12, h - 58],
      [w - 12, h - 58],
      [w - 16, h - 70],
      [16, h - 70],
    ],
    body,
  );
  poly(
    g,
    [
      [16, h - 70],
      [w - 16, h - 70],
      [w - 20, h - 80],
      [20, h - 80],
    ],
    shade(body, 1.3),
  );
  // Monitor on the desk.
  g.fillStyle(0x11151c, 1);
  g.fillRect(w / 2 - 17, h - 98, 34, 20);
  g.fillStyle(o.accent, 1);
  g.fillRect(w / 2 - 14, h - 95, 28, 13);
  g.fillStyle(shade(o.accent, 1.4), 1);
  g.fillRect(w / 2 - 14, h - 95, 28, 3);
}

function drawMarshal(g: G, o: ObstacleDef, w: number, h: number): void {
  const cx = w / 2;
  const vest = o.color;
  // Legs + boots.
  g.fillStyle(0x2b2d42, 1);
  g.fillRect(cx - 16, h - 44, 12, 38);
  g.fillRect(cx + 4, h - 44, 12, 38);
  g.fillStyle(0x11151c, 1);
  g.fillRect(cx - 20, h - 10, 18, 8);
  g.fillRect(cx + 2, h - 10, 18, 8);
  // Outstretched arms (blocking).
  poly(
    g,
    [
      [cx - 20, h - 76],
      [cx - 44, h - 58],
      [cx - 38, h - 50],
      [cx - 14, h - 66],
    ],
    shade(vest, 0.85),
  );
  poly(
    g,
    [
      [cx + 20, h - 76],
      [cx + 44, h - 58],
      [cx + 38, h - 50],
      [cx + 14, h - 66],
    ],
    shade(vest, 0.85),
  );
  g.fillStyle(SKIN_DARK, 1);
  g.fillCircle(cx - 41, h - 54, 5);
  g.fillCircle(cx + 41, h - 54, 5);
  // Hi-vis torso.
  poly(
    g,
    [
      [cx - 22, h - 44],
      [cx + 22, h - 44],
      [cx + 16, h - 80],
      [cx - 16, h - 80],
    ],
    vest,
  );
  g.fillStyle(0xcfd6de, 1);
  g.fillRect(cx - 20, h - 60, 40, 4);
  g.fillRect(cx - 20, h - 68, 40, 4);
  g.fillRect(cx - 2, h - 80, 4, 36);
  // Head.
  poly(
    g,
    [
      [cx - 11, h - 80],
      [cx + 11, h - 80],
      [cx + 9, h - 100],
      [cx - 9, h - 100],
    ],
    SKIN,
  );
  // Angry eyebrows.
  g.fillStyle(0x3a2b1c, 1);
  poly(
    g,
    [
      [cx - 11, h - 95],
      [cx - 3, h - 90],
      [cx - 3, h - 92],
      [cx - 11, h - 98],
    ],
    0x3a2b1c,
  );
  poly(
    g,
    [
      [cx + 11, h - 95],
      [cx + 3, h - 90],
      [cx + 3, h - 92],
      [cx + 11, h - 98],
    ],
    0x3a2b1c,
  );
  g.fillStyle(0x1b2430, 1);
  g.fillCircle(cx - 6, h - 89, 2);
  g.fillCircle(cx + 6, h - 89, 2);
  g.fillStyle(0x7a2e2e, 1);
  g.fillRect(cx - 5, h - 84, 10, 2); // frown
  // Red hard hat.
  g.fillStyle(0xff4d4d, 1);
  poly(
    g,
    [
      [cx - 14, h - 100],
      [cx + 14, h - 100],
      [cx + 10, h - 110],
      [cx - 10, h - 110],
    ],
    0xff4d4d,
  );
  g.fillStyle(shade(0xff4d4d, 0.8), 1);
  g.fillRect(cx - 15, h - 100, 30, 3);
  g.fillStyle(shade(0xff4d4d, 1.3), 1);
  poly(
    g,
    [
      [cx - 8, h - 110],
      [cx + 8, h - 110],
      [cx + 4, h - 114],
      [cx - 4, h - 114],
    ],
    shade(0xff4d4d, 1.3),
  );
}

function drawRack(g: G, o: ObstacleDef, w: number, h: number): void {
  const body = o.color;
  poly(
    g,
    [
      [w - 26, 14],
      [w - 16, 20],
      [w - 16, h - 8],
      [w - 26, h - 8],
    ],
    shade(body, 0.6),
  );
  g.fillStyle(body, 1);
  g.fillRect(26, 14, w - 52, h - 22);
  g.fillStyle(shade(body, 1.5), 1);
  g.fillRect(26, 14, w - 52, 4);
  for (let yy = 26; yy < h - 16; yy += 15) {
    g.fillStyle(0x0a0e14, 1);
    g.fillRect(32, yy, w - 64, 11);
    g.fillStyle(shade(body, 1.7), 1);
    g.fillRect(32, yy, w - 64, 2);
    g.fillStyle(o.accent, 1);
    g.fillCircle(38, yy + 6, 2);
    g.fillStyle(0xffd166, 1);
    g.fillCircle(46, yy + 6, 2);
  }
}

const OBSTACLE_PAINTERS: Record<
  string,
  (g: G, o: ObstacleDef, w: number, h: number) => void
> = {
  drum: drawDrum,
  case: drawCase,
  desk: drawDesk,
  marshal: drawMarshal,
  rack: drawRack,
};

function drawObstacle(g: G, o: ObstacleDef): void {
  const w = 112;
  const h = 120;
  g.clear();
  // Dark contrast backing so obstacles pop against the detailed floor.
  g.fillStyle(0x05070c, 0.5);
  g.fillRoundedRect(6, 6, w - 12, h - 10, 14);
  OBSTACLE_PAINTERS[o.art](g, o, w, h);

  // Clearance cue arrows (kept clear of the artwork).
  const c = CLEARANCE_COLOR[o.clearance];
  if (o.clearance === 'jump') {
    arrow(g, w / 2, 16, 15, c, 'up');
  } else if (o.clearance === 'slide') {
    arrow(g, w / 2, h - 26, 15, c, 'down');
  } else {
    arrow(g, 14, h / 2, 13, c, 'left');
    arrow(g, w - 14, h / 2, 13, c, 'right');
  }
  g.generateTexture(TextureKeys.obstacle(o.id), w, h);
}

// ---------------------------------------------------------------------------
// Collectables
// ---------------------------------------------------------------------------
function drawBarrel(g: G, c: CollectableDef): void {
  const cx = 28;
  facetCylinder(g, cx, 14, 42, 12, c.color);
  g.fillStyle(c.accent, 1);
  g.fillEllipse(cx, 27, 28, 9); // bayonet ring
  g.fillStyle(shade(c.accent, 0.8), 1);
  g.fillEllipse(cx, 29, 28, 6);
  g.fillStyle(0x0a0e14, 1);
  g.fillEllipse(cx, 14, 14, 5); // top hole
  g.fillStyle(shade(c.color, 1.4), 1);
  g.fillEllipse(cx, 13, 9, 3);
  g.fillStyle(0x2b2d42, 1);
  g.fillRect(24, 42, 8, 9); // cable stub
}

function drawCoil(g: G, c: CollectableDef): void {
  facetTorus(g, 28, 27, 23, 15, c.color, 12);
  facetTorus(g, 28, 27, 14, 8, shade(c.color, 0.8), 12);
  g.fillStyle(shade(c.color, 0.85), 1);
  g.fillRect(40, 25, 12, 5); // tail
  g.fillStyle(c.accent, 1);
  g.fillRect(50, 24, 5, 7); // connector tip
}

function drawModule(g: G, c: CollectableDef): void {
  facetBox(g, 13, 44, 28, 20, 7, c.color);
  g.fillStyle(0x0a0e14, 1);
  g.fillRect(16, 30, 22, 8); // slot
  g.fillStyle(c.accent, 1);
  g.fillRect(18, 32, 6, 4); // LED
  g.fillStyle(shade(c.color, 1.4), 1);
  g.fillRect(26, 32, 10, 4); // label
}

const COLLECTABLE_PAINTERS: Record<string, (g: G, c: CollectableDef) => void> =
  {
    barrel: drawBarrel,
    coil: drawCoil,
    module: drawModule,
  };

function drawCollectable(g: G, c: CollectableDef): void {
  const s = 56;
  g.clear();
  COLLECTABLE_PAINTERS[c.art](g, c);
  if (c.rare) {
    g.lineStyle(2, 0xffffff, 0.8);
    g.strokeCircle(28, 28, 25);
  }
  g.generateTexture(TextureKeys.collectable(c.id), s, s);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
export function generateTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  drawPlayer(g);

  // Shadow ellipse.
  g.clear();
  g.fillStyle(0x000000, 0.35);
  g.fillEllipse(40, 12, 72, 20);
  g.generateTexture(TextureKeys.shadow, 80, 24);

  // Particles.
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillRect(0, 0, 6, 6);
  g.generateTexture(TextureKeys.particle, 6, 6);
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillCircle(4, 4, 4);
  g.generateTexture(TextureKeys.spark, 8, 8);

  for (const o of Obstacles) drawObstacle(g, o);
  for (const c of Collectables) drawCollectable(g, c);

  // Power-ups: glowing hex badges.
  for (const p of PowerUps) {
    g.clear();
    const s = 56;
    const cx = s / 2;
    const cy = s / 2;
    const pts: Phaser.Geom.Point[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(
        new Phaser.Geom.Point(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24),
      );
    }
    g.fillStyle(p.color, 1);
    g.fillPoints(pts, true);
    g.fillStyle(p.accent, 1);
    g.fillCircle(cx, cy, 12);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(cx, cy, 5);
    g.generateTexture(TextureKeys.powerup(p.id), s, s);
  }

  g.destroy();
}
