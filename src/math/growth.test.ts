import { describe, expect, it } from 'vitest';
import { sievePrimes } from './sieve';
import { gapsOf } from './gaps';
import { binnedMeanGaps } from './growth';

const primes = sievePrimes(10_000_000);
const gaps = gapsOf(primes);

describe('binnedMeanGaps', () => {
  it('returns the requested number of bins', () => {
    expect(binnedMeanGaps(primes, gaps, 40)).toHaveLength(40);
  });

  it('tracks ln p within 5% once p is large', () => {
    const bins = binnedMeanGaps(primes, gaps, 40).slice(4);
    expect(bins.every((b) => Math.abs(b.mean / Math.log(b.pMid) - 1) < 0.05)).toBe(true);
  });

  it('rejects a bin count below 1', () => {
    expect(() => binnedMeanGaps(primes, gaps, 0)).toThrow(RangeError);
  });
});
