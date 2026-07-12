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

  // ---- Obstacles: distinct silhouettes so clearance is readable ----
  for (const o of Obstacles) {
    g.clear();
    const w = 96;
    const h = o.clearance === 'slide' ? 96 : 84;
    g.fillStyle(o.color, 1);
    if (o.clearance === 'jump') {
      rr(g, 8, h - 46, w - 16, 40, 8); // low block to hop over
      g.fillStyle(o.accent, 1);
      rr(g, 8, h - 46, w - 16, 8, 8);
    } else if (o.clearance === 'slide') {
      rr(g, 8, 6, w - 16, 26, 8); // overhead beam to slide under
      g.fillStyle(o.accent, 1);
      rr(g, 8, 24, w - 16, 6, 4);
      g.fillStyle(o.color, 1);
      rr(g, 18, 32, 10, h - 40, 4);
      rr(g, w - 28, 32, 10, h - 40, 4);
    } else {
      rr(g, 10, 8, w - 20, h - 14, 10); // full column, must switch lanes
      g.fillStyle(o.accent, 1);
      for (let i = 0; i < 4; i++) rr(g, 18, 16 + i * 16, w - 36, 6, 3);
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
