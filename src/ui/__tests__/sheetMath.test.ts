import { describe, expect, it } from '@jest/globals';
import { settle, snapPositions } from '../sheetMath';

describe('sheetMath', () => {
  it('positions snaps inside the tallest sheet', () => {
    expect(snapPositions(['50%', '90%'], 1000)).toEqual({
      tallest: 900,
      positions: [400, 0],
    });
  });

  it('settles on the nearest snap, a fling, or closes', () => {
    const positions = [400, 0];
    expect(settle(positions, 900, 380, 0)).toBe(0);
    expect(settle(positions, 900, 150, 0)).toBe(1);
    expect(settle(positions, 900, 380, -3000)).toBe(1);
    expect(settle(positions, 900, 700, 500)).toBe(-1);
  });
});
