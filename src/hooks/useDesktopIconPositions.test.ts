import { describe, expect, it } from 'vitest';
import {
  ICON_HEIGHT,
  clampIconPosition,
  computeDefaultPositions,
} from './useDesktopIconPositions';

describe('positions des icônes du bureau', () => {
  it('dispose les icônes en colonnes et passe à la colonne suivante quand il manque de place', () => {
    const pos = computeDefaultPositions(['motivation', 'cv', 'ie'], 34 + 32 + ICON_HEIGHT * 2 + 10);
    expect(pos.motivation).toEqual({ x: 14, y: 16 });
    expect(pos.cv.x).toBe(14);
    expect(pos.ie.x).toBeGreaterThan(14);
    expect(pos.ie.y).toBe(16);
  });

  it('garde une icône dans la zone visible', () => {
    expect(clampIconPosition({ x: -50, y: 5000 }, { width: 800, height: 600 })).toEqual({
      x: 0,
      y: 600 - 34 - ICON_HEIGHT,
    });
  });
});
