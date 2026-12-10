import { describe, expect, it } from 'vitest';
import { TAU, wrapAngle, residueAngle } from './angle';

describe('wrapAngle', () => {
  it('maps any angle into [0, 2π)', () => {
    expect(wrapAngle(-Math.PI / 2)).toBeCloseTo(1.5 * Math.PI);
    expect(wrapAngle(TAU)).toBe(0);
  });

  it('stays accurate for angles as large as 10^7 radians', () => {
    expect(wrapAngle(10_000_000)).toBeCloseTo(10_000_000 - TAU * Math.floor(10_000_000 / TAU), 9);
  });
});

describe('residueAngle', () => {
  it('places integer n at its residue mod m around the circle', () => {
    expect(residueAngle(7, 6)).toBeCloseTo(TAU / 6);
    expect(residueAngle(11, 6)).toBeCloseTo((5 * TAU) / 6);
  });
});
