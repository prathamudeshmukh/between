import { describe, expect, it } from 'vitest';
import { sievePrimes } from './sieve';

describe('sievePrimes', () => {
  it('returns the primes up to and including the limit', () => {
    expect(Array.from(sievePrimes(30))).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });

  it('matches known prime counts π(10^6) and π(10^7)', () => {
    expect(sievePrimes(1_000_000).length).toBe(78_498);
    expect(sievePrimes(10_000_000).length).toBe(664_579);
  });

  it('rejects limits below 2 or non-integers', () => {
    expect(() => sievePrimes(1)).toThrow(RangeError);
    expect(() => sievePrimes(10.5)).toThrow(RangeError);
  });
});
