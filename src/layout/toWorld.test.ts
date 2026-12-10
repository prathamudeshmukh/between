import { describe, expect, it } from 'vitest';
import { toWorld } from './toWorld';

describe('toWorld', () => {
  it('turns (x, angle, radius) into a point coiled around the x axis', () => {
    const [x, y, z] = toWorld(5, Math.PI / 2, 2);
    expect([x, y, z].map((v) => Number(v.toFixed(6)))).toEqual([5, 0, 2]);
  });
});
