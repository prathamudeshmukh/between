export interface RecordGap {
  /** Index of the prime that opens the gap. */
  readonly index: number;
  readonly prime: number;
  readonly gap: number;
}

const TWIN_GAP = 2;

/** gaps[i] = primes[i + 1] − primes[i]. */
export function gapsOf(primes: Uint32Array): Uint16Array {
  const gaps = new Uint16Array(Math.max(0, primes.length - 1));
  for (let i = 0; i < gaps.length; i++) gaps[i] = primes[i + 1] - primes[i];
  return gaps;
}

/** Maximal gaps: each one larger than every gap before it. */
export function recordGaps(primes: Uint32Array, gaps: Uint16Array): RecordGap[] {
  const records: RecordGap[] = [];
  let largest = 0;
  for (let i = 0; i < gaps.length; i++) {
    if (gaps[i] > largest) {
      largest = gaps[i];
      records.push({ index: i, prime: primes[i], gap: gaps[i] });
    }
  }
  return records;
}

export function twinPairCount(gaps: Uint16Array): number {
  let count = 0;
  for (const gap of gaps) if (gap === TWIN_GAP) count++;
  return count;
}
