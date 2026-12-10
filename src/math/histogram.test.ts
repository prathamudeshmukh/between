import { describe, expect, it } from 'vitest';
import { sievePrimes } from './sieve';
import { gapsOf } from './gaps';
import { championTimeline, histogramCheckpoints, soleChampionFrom, championsOf } from './histogram';

const primes = sievePrimes(1_000_000);
const gaps = gapsOf(primes);

function bruteHistogram(x: number): Map<number, number> {
  const counts = new Map<number, number>();
  for (let i = 0; i < gaps.length && primes[i + 1] <= x; i++) {
    counts.set(gaps[i], (counts.get(gaps[i]) ?? 0) + 1);
  }
  return counts;
}

describe('histogramCheckpoints', () => {
  it('counts gaps whose closing prime is ≤ x, matching brute force', () => {
    const [checkpoint] = histogramCheckpoints(primes, gaps, [5000]);
    const brute = bruteHistogram(5000);
    expect(checkpoint.counts[6]).toBe(brute.get(6));
    expect(checkpoint.counts[2]).toBe(brute.get(2));
  });

  it('keeps checkpoint x values in the order given', () => {
    const checkpoints = histogramCheckpoints(primes, gaps, [10, 100, 1000]);
    expect(checkpoints.map((c) => c.x)).toEqual([10, 100, 1000]);
  });

  it('rejects checkpoints that are not ascending', () => {
    expect(() => histogramCheckpoints(primes, gaps, [100, 10])).toThrow(RangeError);
  });
});

describe('championsOf', () => {
  it('returns every gap tied for the highest count', () => {
    expect(championsOf(Uint32Array.from([0, 0, 3, 0, 3, 0, 1]))).toEqual([2, 4]);
  });
});

describe('championTimeline', () => {
  it('starts with gap 1 and ends with 6 as the sole champion at 10^6', () => {
    const timeline = championTimeline(primes, gaps);
    expect(timeline[0].champions).toEqual([1]);
    expect(timeline.at(-1)?.champions).toEqual([6]);
  });

  it('agrees with a brute-force histogram at the moment 6 takes over for good', () => {
    const takeover = soleChampionFrom(championTimeline(primes, gaps), 6) ?? Number.NaN;
    const brute = bruteHistogram(takeover);
    const six = brute.get(6) ?? 0;
    expect([...brute.entries()].every(([gap, count]) => gap === 6 || count < six)).toBe(true);
  });

  it('reports no takeover for a gap that never wins', () => {
    expect(soleChampionFrom(championTimeline(primes, gaps), 4)).toBeNull();
  });
});
