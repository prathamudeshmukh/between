import { describe, expect, it } from 'vitest';
import { resolveBeat, smoothstep } from './timeline';

describe('resolveBeat', () => {
  const weights = [1, 1, 2];

  it('maps overall progress to a beat and progress within it', () => {
    expect(resolveBeat(0.125, weights)).toEqual({ index: 0, local: 0.5 });
    expect(resolveBeat(0.75, weights)).toEqual({ index: 2, local: 0.5 });
  });

  it('clamps out-of-range progress to the ends', () => {
    expect(resolveBeat(-1, weights)).toEqual({ index: 0, local: 0 });
    expect(resolveBeat(2, weights)).toEqual({ index: 2, local: 1 });
  });

  it('rejects empty or non-positive weights', () => {
    expect(() => resolveBeat(0.5, [])).toThrow(RangeError);
    expect(() => resolveBeat(0.5, [1, 0])).toThrow(RangeError);
  });
});

describe('smoothstep', () => {
  it('eases between edges and clamps outside them', () => {
    expect([smoothstep(0, 1, -1), smoothstep(0, 1, 0.5), smoothstep(0, 1, 2)]).toEqual([0, 0.5, 1]);
  });
});
