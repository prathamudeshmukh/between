export interface MeanGapBin {
  readonly pMid: number;
  readonly mean: number;
}

/** Mean gap over equal-width bins of p. */
export function binnedMeanGaps(primes: Uint32Array, gaps: Uint16Array, binCount: number): MeanGapBin[] {
  if (!Number.isInteger(binCount) || binCount < 1) throw new RangeError(`binCount must be ≥ 1, got ${binCount}`);
  const span = primes[primes.length - 1] + 1;
  const sums = new Float64Array(binCount);
  const counts = new Uint32Array(binCount);
  for (let i = 0; i < gaps.length; i++) {
    const bin = Math.min(binCount - 1, Math.floor((primes[i] / span) * binCount));
    sums[bin] += gaps[i];
    counts[bin]++;
  }
  return Array.from(sums, (sum, bin) => ({
    pMid: ((bin + 0.5) / binCount) * span,
    mean: counts[bin] > 0 ? sum / counts[bin] : 0,
  }));
}
