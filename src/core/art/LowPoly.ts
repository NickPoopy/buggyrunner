import Phaser from 'phaser';

/**
 * Small toolkit for drawing flat-shaded, faceted "low-poly" sprites with Phaser
 * Graphics. Shapes are built from filled polygons in a few shades of a base
 * colour to fake directional lighting — no image assets required.
 */

export type Pt = [number, number];

/** Multiply an RGB colour by a factor (clamped) to lighten/darken it. */
export function shade(color: number, f: number): number {
  const r = Math.max(0, Math.min(255, Math.round(((color >> 16) & 0xff) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((color >> 8) & 0xff) * f)));
  const b = Math.max(0, Math.min(255, Math.round((color & 0xff) * f)));
  return (r << 16) | (g << 8) | b;
}

/** Fill an arbitrary polygon. */
export function poly(
  g: Phaser.GameObjects.Graphics,
  pts: Pt[],
  color: number,
  alpha = 1,
): void {
  if (pts.length < 3) return;
  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillPath();
}

/** Fill a triangle. */
export function tri(
  g: Phaser.GameObjects.Graphics,
  a: Pt,
  b: Pt,
  c: Pt,
  color: number,
): void {
  g.fillStyle(color, 1);
  g.fillTriangle(a[0], a[1], b[0], b[1], c[0], c[1]);
}

/**
 * A faceted "3D" box drawn in isometric-ish projection: a front face, a lighter
 * top face and a darker right face. Origin is the front-bottom-left at (x, y).
 */
export function facetBox(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  color: number,
): void {
  // Front face.
  poly(
    g,
    [
      [x, y],
      [x + w, y],
      [x + w, y - h],
      [x, y - h],
    ],
    color,
  );
  // Top face (lighter).
  poly(
    g,
    [
      [x, y - h],
      [x + w, y - h],
      [x + w + depth, y - h - depth],
      [x + depth, y - h - depth],
    ],
    shade(color, 1.35),
  );
  // Right face (darker).
  poly(
    g,
    [
      [x + w, y],
      [x + w + depth, y - depth],
      [x + w + depth, y - h - depth],
      [x + w, y - h],
    ],
    shade(color, 0.6),
  );
}

/**
 * A faceted vertical cylinder (barrel/connector body) centred on cx spanning
 * [top, bottom]. Lit from the left with a few vertical facets.
 */
export function facetCylinder(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  top: number,
  bottom: number,
  radius: number,
  color: number,
): void {
  const strips = 4;
  const shades = [1.3, 1.05, 0.8, 0.55];
  for (let i = 0; i < strips; i++) {
    const x0 = cx - radius + (2 * radius * i) / strips;
    const x1 = cx - radius + (2 * radius * (i + 1)) / strips;
    poly(
      g,
      [
        [x0, top],
        [x1, top],
        [x1, bottom],
        [x0, bottom],
      ],
      shade(color, shades[i]),
    );
  }
  // Top cap ellipse (lighter).
  g.fillStyle(shade(color, 1.4), 1);
  g.fillEllipse(cx, top, radius * 2, radius * 0.7);
  // Bottom cap ellipse (darker).
  g.fillStyle(shade(color, 0.7), 1);
  g.fillEllipse(cx, bottom, radius * 2, radius * 0.6);
}

/**
 * A faceted torus/coil (a loop of cable) centred at (cx, cy). Drawn as an
 * alternating-shade ring around an inner hole.
 */
export function facetTorus(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  color: number,
  segments = 12,
): void {
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const f = 0.6 + 0.5 * (0.5 + 0.5 * Math.cos(a0 - Math.PI / 4));
    poly(
      g,
      [
        [cx + Math.cos(a0) * outer, cy + Math.sin(a0) * outer * 0.62],
        [cx + Math.cos(a1) * outer, cy + Math.sin(a1) * outer * 0.62],
        [cx + Math.cos(a1) * inner, cy + Math.sin(a1) * inner * 0.62],
        [cx + Math.cos(a0) * inner, cy + Math.sin(a0) * inner * 0.62],
      ],
      shade(color, f),
    );
  }
}
