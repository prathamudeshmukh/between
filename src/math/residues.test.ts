import { describe, expect, it } from 'vitest';
import { sievePrimes } from './sieve';
import { occupiedResidues, totient } from './residues';

const primes = sievePrimes(1_000_000);

describe('totient', () => {
  it('counts residues coprime to n', () => {
    expect([totient(6), totient(44), totient(710), totient(30), totient(210)]).toEqual([2, 20, 280, 8, 48]);
  });

  it('rejects non-positive input', () => {
    expect(() => totient(0)).toThrow(RangeError);
  });
});

describe('occupiedResidues', () => {
  it('finds primes above m fall only in the φ(m) coprime classes', () => {
    expect([6, 44, 710].map((m) => occupiedResidues(primes, m))).toEqual([2, 20, 280]);
  });
});
