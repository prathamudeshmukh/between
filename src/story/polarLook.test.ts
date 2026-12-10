import { describe, expect, it } from 'vitest';
import { polarPointLook, visibleRadius } from './polarLook';

const full = { limit: 10_000_000, primeCount: 664_579 };

describe('polarPointLook', () => {
  it('draws big, solid points when only a few hundred primes are in view', () => {
    expect(polarPointLook(300, full)).toEqual({ size: 3.4, opacity: 1 });
  });

  it('thins points out when the whole range is in view so dense rays do not saturate', () => {
    const far = polarPointLook(full.limit, full);
    expect(far.size).toBeLessThan(1.5);
    expect(far.opacity).toBeLessThan(0.25);
  });

  it('keeps fewer primes brighter when the range is smaller', () => {
    const reduced = polarPointLook(1_000_000, { limit: 1_000_000, primeCount: 78_498 });
    expect(reduced.opacity).toBeGreaterThan(polarPointLook(full.limit, full).opacity);
  });
});

describe('visibleRadius', () => {
  it('converts camera distance back to the radius it frames', () => {
    expect(visibleRadius(1000)).toBeCloseTo(1000 * Math.tan((20 * Math.PI) / 180));
  });
});
