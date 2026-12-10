import { describe, expect, it } from 'vitest';
import { sievePrimes } from './sieve';
import { gapsOf, recordGaps, twinPairCount } from './gaps';

const primes = sievePrimes(10_000_000);
const gaps = gapsOf(primes);

describe('gapsOf', () => {
  it('measures the distance from each prime to the next', () => {
    expect(Array.from(gapsOf(sievePrimes(30)))).toEqual([1, 2, 2, 4, 2, 4, 2, 4, 6]);
  });

  it('has one fewer gap than primes, and every gap after 2→3 is even', () => {
    expect(gaps.length).toBe(primes.length - 1);
    expect(gaps.slice(1).every((g) => g % 2 === 0)).toBe(true);
  });

  it('returns no gaps for a single prime', () => {
    expect(gapsOf(new Uint32Array([2])).length).toBe(0);
  });
});

describe('recordGaps', () => {
  it('finds the maximal gaps below 10^7 (OEIS A005250)', () => {
    const expected = [1, 2, 4, 6, 8, 14, 18, 20, 22, 34, 36, 44, 52, 72, 86, 96, 112, 114, 118, 132, 148, 154];
    expect(recordGaps(primes, gaps).map((r) => r.gap)).toEqual(expected);
  });

  it('reports the prime that starts each record gap', () => {
    const records = recordGaps(primes, gaps);
    expect(records[5]).toEqual({ index: 29, prime: 113, gap: 14 });
    expect(records.at(-1)?.prime).toBe(4_652_353);
  });
});

describe('twinPairCount', () => {
  it('counts gaps of exactly 2', () => {
    expect(twinPairCount(gapsOf(sievePrimes(100)))).toBe(8);
    expect(twinPairCount(gaps)).toBe(58_980);
  });
});
