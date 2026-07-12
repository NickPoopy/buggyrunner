import { describe, expect, it } from 'vitest';
import { getPalette, toCss, Palettes } from '@/config/Palette';

describe('Palette', () => {
  it('returns the requested palette', () => {
    expect(getPalette('broadcast')).toBe(Palettes.broadcast);
    expect(getPalette('highContrast')).toBe(Palettes.highContrast);
  });

  it('falls back to broadcast for an unknown id', () => {
    // @ts-expect-error intentionally invalid id
    expect(getPalette('nope')).toBe(Palettes.broadcast);
  });

  it('formats colours as 6-digit CSS hex', () => {
    expect(toCss(0x2ec4b6)).toBe('#2ec4b6');
    expect(toCss(0x000000)).toBe('#000000');
    expect(toCss(0xff)).toBe('#0000ff');
  });
});
