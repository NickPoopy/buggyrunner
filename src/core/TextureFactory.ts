import Phaser from 'phaser';
import { Collectables, Obstacles, PowerUps } from '@/config/Content';

/**
 * Generates every game texture procedurally with Phaser Graphics so the build
 * ships with no binary image assets. Textures are drawn once at preload and
 * cached in the Phaser texture manager.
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

function rr(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  g.fillRoundedRect(x, y, w, h, r);
}

type ArrowDir = 'up' | 'down' | 'left' | 'right';

/** Draw a bold directional arrow — the core of the clearance language. */
function arrow(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  size: number,
  color: number,
  dir: ArrowDir,
): void {
  g.fillStyle(color, 1);
  const s = size;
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

/** Horizontal hazard banding to read as caution tape. */
function hazardStripes(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
): void {
  g.fillStyle(color, 0.85);
  for (let i = 0; i * 12 < h - 4; i += 2) {
    g.fillRect(x, y + i * 12, w, 6);
  }
}

export function generateTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // ---- Player: a broadcast buggy / rigger sprite ----
  g.clear();
  g.fillStyle(0x000000, 0.001);
  g.fillRect(0, 0, 96, 120); // padding
  g.fillStyle(0x1b2430, 1);
  rr(g, 14, 30, 68, 70, 12); // body
  g.fillStyle(0x2ec4b6, 1);
  rr(g, 20, 20, 56, 34, 10); // cab / hi-vis top
  g.fillStyle(0xffd166, 1);
  rr(g, 24, 8, 48, 16, 8); // helmet
  g.fillStyle(0x0a0e14, 1);
  g.fillCircle(30, 104, 12); // wheel L
  g.fillCircle(66, 104, 12); // wheel R
  g.fillStyle(0x3a4658, 1);
  g.fillCircle(30, 104, 5);
  g.fillCircle(66, 104, 5);
  g.fillStyle(0xffffff, 0.85);
  rr(g, 30, 60, 36, 8, 4); // reflective strip
  g.generateTexture(TextureKeys.player, 96, 120);

  // ---- Shadow ellipse ----
  g.clear();
  g.fillStyle(0x000000, 0.35);
  g.fillEllipse(40, 12, 72, 20);
  g.generateTexture(TextureKeys.shadow, 80, 24);

  // ---- Particles ----
  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillRect(0, 0, 6, 6);
  g.generateTexture(TextureKeys.particle, 6, 6);

  g.clear();
  g.fillStyle(0xffffff, 1);
  g.fillCircle(4, 4, 4);
  g.generateTexture(TextureKeys.spark, 8, 8);

  // ---- Obstacles ----
  // A single, consistent clearance language so the required action is obvious:
  //   amber + UP arrows   = JUMP over (low hurdle on the ground)
  //   cyan  + DOWN arrows = SLIDE under (overhead beam, gap beneath)
  //   red   + SIDE arrows = SWITCH lane (full-lane barrier, go around)
  const clearanceColor: Record<string, number> = {
    jump: 0xffb703,
    slide: 0x4cc9f0,
    switch: 0xff4d6d,
  };
  for (const o of Obstacles) {
    g.clear();
    const w = 108;
    const h = 104;
    const main = clearanceColor[o.clearance];

    // Dark contrast backing so obstacles pop against the detailed floor.
    g.fillStyle(0x05070c, 0.6);
    rr(g, 5, 4, w - 10, h - 8, 12);

    if (o.clearance === 'jump') {
      g.fillStyle(0x11151c, 1);
      rr(g, 12, h - 44, w - 24, 36, 8);
      g.fillStyle(main, 1);
      rr(g, 15, h - 41, w - 30, 28, 6);
      hazardStripes(g, 15, h - 41, w - 30, 28, o.accent);
      arrow(g, w / 2, h - 60, 18, 0xffffff, 'up');
      arrow(g, w / 2, h - 88, 13, 0xffffff, 'up');
    } else if (o.clearance === 'slide') {
      g.fillStyle(0x2a3340, 1);
      rr(g, 20, 30, 8, h - 40, 3);
      rr(g, w - 28, 30, 8, h - 40, 3);
      g.fillStyle(0x11151c, 1);
      rr(g, 12, 4, w - 24, 34, 8);
      g.fillStyle(main, 1);
      rr(g, 15, 7, w - 30, 26, 6);
      hazardStripes(g, 15, 7, w - 30, 26, o.accent);
      arrow(g, w / 2, 54, 18, 0xffffff, 'down');
      arrow(g, w / 2, 82, 13, 0xffffff, 'down');
    } else {
      g.fillStyle(0x11151c, 1);
      rr(g, 12, 8, w - 24, h - 18, 10);
      g.fillStyle(main, 1);
      rr(g, 15, 11, w - 30, h - 24, 8);
      hazardStripes(g, 15, 11, w - 30, h - 24, 0xffffff);
      arrow(g, 20, h / 2, 15, 0xffffff, 'left');
      arrow(g, w - 20, h / 2, 15, 0xffffff, 'right');
    }
    g.generateTexture(TextureKeys.obstacle(o.id), w, h);
  }

  // ---- Collectables: cable reels / connectors ----
  for (const c of Collectables) {
    g.clear();
    const s = 48;
    g.fillStyle(c.color, 1);
    g.fillCircle(s / 2, s / 2, 20);
    g.fillStyle(c.accent, 1);
    g.fillCircle(s / 2, s / 2, 12);
    g.fillStyle(c.color, 1);
    g.fillCircle(s / 2, s / 2, 5);
    if (c.rare) {
      g.lineStyle(3, 0xffffff, 0.9);
      g.strokeCircle(s / 2, s / 2, 22);
    }
    g.generateTexture(TextureKeys.collectable(c.id), s, s);
  }

  // ---- Power-ups: glowing hex badges ----
  for (const p of PowerUps) {
    g.clear();
    const s = 56;
    const cx = s / 2;
    const cy = s / 2;
    const pts: number[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
    }
    g.fillStyle(p.color, 1);
    g.fillPoints(
      pts.reduce<Phaser.Geom.Point[]>((acc, _v, i, arr) => {
        if (i % 2 === 0) acc.push(new Phaser.Geom.Point(arr[i], arr[i + 1]));
        return acc;
      }, []),
      true,
    );
    g.fillStyle(p.accent, 1);
    g.fillCircle(cx, cy, 12);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(cx, cy, 5);
    g.generateTexture(TextureKeys.powerup(p.id), s, s);
  }

  g.destroy();
}
