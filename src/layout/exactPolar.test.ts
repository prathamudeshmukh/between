import { describe, expect, it } from 'vitest';
import { exactPolarPositions, relativeView, splitDouble } from './exactPolar';

describe('splitDouble', () => {
  it('splits a double into float32 high and low parts that sum back to it', () => {
    const value = 9_999_991 * Math.cos(9_999_991);
    const [high, low] = splitDouble(value);
    expect(Math.fround(high)).toBe(high);
    expect(Math.abs(high + low - value)).toBeLessThan(1e-6);
  });
});

describe('exactPolarPositions', () => {
  it('places each prime at (p cos p, p sin p) far more precisely than float32 alone', () => {
    const p = 9_999_991;
    const { high, low } = exactPolarPositions(new Uint32Array([p]));
    const exactY = p * Math.cos(p);
    expect(Math.abs(high[0] + low[0] - exactY)).toBeLessThan(1e-3);
  });
});

describe('relativeView', () => {
  it('moves the view translation so the given centre becomes the origin', () => {
    // A camera at (0, 0, 10) looking down -z: view = translate(0, 0, -10).
    const view = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -10, 1];
    const shifted = relativeView(view, [0, 5_000_000, 0]);
    expect(shifted.slice(12, 15)).toEqual([0, 5_000_000, -10]);
  });
});
