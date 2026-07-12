/**
 * Colour palettes for BuggyRunner. A default broadcast palette plus
 * colour-blind-safe and high-contrast variants selectable from Settings.
 */

export interface Palette {
  bg: number;
  wall: number;
  floor: number;
  laneLine: number;
  fog: number;
  player: number;
  playerAccent: number;
  hudText: string;
  hudAccent: string;
  good: number;
  warn: number;
  danger: number;
  shield: number;
  magnet: number;
  score: number;
}

export type PaletteId = 'broadcast' | 'deuteranopia' | 'highContrast';

export const Palettes: Record<PaletteId, Palette> = {
  broadcast: {
    bg: 0x0a0e14,
    wall: 0x161d29,
    floor: 0x10151f,
    laneLine: 0x2a3546,
    fog: 0x0d3b66,
    player: 0x2ec4b6,
    playerAccent: 0xffd166,
    hudText: '#e6f1ff',
    hudAccent: '#2ec4b6',
    good: 0x2ec4b6,
    warn: 0xffd166,
    danger: 0xff4d6d,
    shield: 0x4cc9f0,
    magnet: 0xf72585,
    score: 0xffd166,
  },
  // Deuteranopia-safe: avoid red/green confusion, lean on blue/orange/cyan.
  deuteranopia: {
    bg: 0x0a0e14,
    wall: 0x1a2030,
    floor: 0x121722,
    laneLine: 0x38445c,
    fog: 0x1b4965,
    player: 0x4cc9f0,
    playerAccent: 0xffb703,
    hudText: '#eef4ff',
    hudAccent: '#4cc9f0',
    good: 0x4cc9f0,
    warn: 0xffb703,
    danger: 0xfb8500,
    shield: 0x8ecae6,
    magnet: 0x9d4edd,
    score: 0xffb703,
  },
  highContrast: {
    bg: 0x000000,
    wall: 0x1c1c1c,
    floor: 0x0a0a0a,
    laneLine: 0x555555,
    fog: 0x111111,
    player: 0xffffff,
    playerAccent: 0xffff00,
    hudText: '#ffffff',
    hudAccent: '#ffff00',
    good: 0x00ff00,
    warn: 0xffff00,
    danger: 0xff0000,
    shield: 0x00ffff,
    magnet: 0xff00ff,
    score: 0xffff00,
  },
};

export function getPalette(id: PaletteId): Palette {
  return Palettes[id] ?? Palettes.broadcast;
}

/** Convert 0xRRGGBB to a CSS hex string. */
export function toCss(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}
