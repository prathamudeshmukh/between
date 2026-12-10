import { describe, expect, it } from 'vitest';
import { sievePrimes } from '../math/sieve';
import { gapsOf } from '../math/gaps';
import { POINT_STRIDE, pointLayout, SCATTER_WIDTH } from './pointLayouts';
import { wrapAngle } from './angle';

const primes = sievePrimes(1000);
const gaps = gapsOf(primes);
const data = { primes, gaps };

function point(layout: Float32Array, i: number) {
  const [x, angle, radius] = layout.subarray(i * POINT_STRIDE, (i + 1) * POINT_STRIDE);
  return { x, angle, radius };
}

describe('pointLayout', () => {
  it('lays the number line out at x = p', () => {
    expect(point(pointLayout(data, { kind: 'line' }), 4)).toEqual({ x: 11, angle: 0, radius: 0 });
  });

  it('plots polar points at radius p and angle p radians', () => {
    const p = point(pointLayout(data, { kind: 'polar' }), 10);
    expect(p.radius).toBe(31);
    expect(p.angle).toBeCloseTo(wrapAngle(31), 5);
  });

  it('scatters (p, gap) with the full range spanning SCATTER_WIDTH', () => {
    const layout = pointLayout(data, { kind: 'scatter', limit: 1000 });
    const last = point(layout, primes.length - 2);
    expect(last.x).toBeCloseTo((primes[primes.length - 2] / 1000) * SCATTER_WIDTH, 4);
    expect(point(layout, primes.length - 1).radius).toBe(0);
  });

  it('places helix points on the same spokes as the bars', () => {
    const p = point(pointLayout(data, { kind: 'helix', modulus: 6 }), 3);
    expect(p.angle).toBeCloseTo(Math.PI / 3);
  });
});
