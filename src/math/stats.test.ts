import { describe, expect, it } from 'vitest';
import { computePrimeStats } from './stats';

const stats = computePrimeStats(1_000_000);

describe('computePrimeStats', () => {
  it('summarises the range for captions', () => {
    expect(stats.summary.primeCount).toBe(78_498);
    expect(stats.summary.largestGap).toEqual({ index: stats.summary.largestGap.index, prime: 492_113, gap: 114 });
    expect(stats.summary.occupied).toEqual({ 6: 2, 44: 20, 710: 280 });
  });

  it('records when 6 becomes the champion for good', () => {
    expect(stats.summary.sixTakeover).toBeGreaterThan(100);
    expect(stats.summary.sixTakeover).toBeLessThan(2000);
  });

  it('produces ascending histogram checkpoints that end at the limit', () => {
    const xs = stats.checkpoints.map((c) => c.x);
    expect(xs.at(-1)).toBe(1_000_000);
    expect(xs.every((x, i) => i === 0 || x > xs[i - 1])).toBe(true);
  });
});
