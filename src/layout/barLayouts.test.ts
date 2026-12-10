import { describe, expect, it } from 'vitest';
import { sievePrimes } from '../math/sieve';
import { gapsOf } from '../math/gaps';
import { BAR_STRIDE, barLayout, helixRadius, type BarWindow } from './barLayouts';
import { TAU } from './angle';

const primes = sievePrimes(1000);
const gaps = gapsOf(primes);
const window: BarWindow = { primes, gaps, start: 2, count: 10, origin: 5 };

function bar(layout: Float32Array, i: number) {
  const [x, angle, radius, length, width] = layout.subarray(i * BAR_STRIDE, (i + 1) * BAR_STRIDE);
  return { x, angle, radius, length, width };
}

describe('barLayout skyline', () => {
  it('turns each gap into a square spanning p → next prime, relative to the window start', () => {
    const layout = barLayout(window, { kind: 'skyline' });
    expect(bar(layout, 0)).toEqual({ x: 1, angle: 0, radius: 0, length: 2, width: 2 });
    expect(bar(layout, 1)).toEqual({ x: 4, angle: 0, radius: 0, length: 4, width: 4 });
  });
});

describe('barLayout flat', () => {
  it('keeps skyline footprints but with zero height', () => {
    expect(bar(barLayout(window, { kind: 'flat' }), 1).length).toBe(0);
  });
});

describe('barLayout helix', () => {
  it('winds integers m per turn so primes > 3 sit on the 1 and 5 spokes for m = 6', () => {
    const layout = barLayout(window, { kind: 'helix', modulus: 6 });
    const angles = new Set(Array.from({ length: window.count }, (_, i) => bar(layout, i).angle.toFixed(4)));
    expect([...angles].sort()).toEqual([(TAU / 6).toFixed(4), ((5 * TAU) / 6).toFixed(4)].sort());
  });

  it('sits bars on the coil radius, keeping x on the number line', () => {
    const first = bar(barLayout(window, { kind: 'helix', modulus: 6 }), 0);
    expect(first.radius).toBe(helixRadius(6));
    expect(first.x).toBe(0);
  });

  it('clamps the window to the available gaps', () => {
    const layout = barLayout({ ...window, start: gaps.length - 3, count: 10 }, { kind: 'helix', modulus: 30 });
    expect(layout.length).toBe(3 * BAR_STRIDE);
  });
});
