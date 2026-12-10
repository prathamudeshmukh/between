import { describe, expect, it } from 'vitest';
import { sievePrimes } from '../math/sieve';
import { gapsOf } from '../math/gaps';
import { LayoutCache, BAR_CACHE_SIZE } from './layoutCache';

const primes = sievePrimes(100_000);
const gaps = gapsOf(primes);
const windowAt = (start: number) => ({ primes, gaps, start, count: 100, origin: primes[start] });

describe('LayoutCache', () => {
  it('returns the same array for a repeated request', () => {
    const cache = new LayoutCache({ primes, gaps });
    expect(cache.barsFor(windowAt(0), { kind: 'skyline' })).toBe(cache.barsFor(windowAt(0), { kind: 'skyline' }));
  });

  it('keeps only the most recent bar windows so dragging the window slider cannot leak memory', () => {
    const cache = new LayoutCache({ primes, gaps });
    const first = cache.barsFor(windowAt(0), { kind: 'skyline' });
    for (let start = 1; start <= BAR_CACHE_SIZE; start++) cache.barsFor(windowAt(start), { kind: 'skyline' });
    expect(cache.barsFor(windowAt(0), { kind: 'skyline' })).not.toBe(first);
  });
});
