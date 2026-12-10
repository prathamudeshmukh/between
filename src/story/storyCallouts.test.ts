import { describe, expect, it } from 'vitest';
import { sievePrimes } from '../math/sieve';
import { gapsOf, recordGaps } from '../math/gaps';
import { storyCallouts } from './storyCallouts';

const primes = sievePrimes(1000);
const gaps = gapsOf(primes);
const callouts = storyCallouts(primes, gaps, recordGaps(primes, gaps));

describe('storyCallouts', () => {
  it('labels the largest record gap within the opening view, on top of its square', () => {
    const record = callouts.find((c) => c.accent);
    expect(record?.text).toBe('record gap: 14 after 113');
    expect(record?.world[0]).toBe(120);
  });

  it('labels a twin-prime pair', () => {
    expect(callouts.some((c) => c.text.startsWith('twin primes'))).toBe(true);
  });

  it('marks the number line every ten', () => {
    expect(callouts.filter((c) => /^\d+$/.test(c.text)).map((c) => c.text).slice(0, 3)).toEqual(['0', '10', '20']);
  });
});
