import { sievePrimes } from './sieve';
import { gapsOf, recordGaps, twinPairCount, type RecordGap } from './gaps';
import { championTimeline, histogramCheckpoints, soleChampionFrom, type HistogramCheckpoint } from './histogram';
import { binnedMeanGaps, type MeanGapBin } from './growth';
import { occupiedResidues } from './residues';

export const SPIRAL_MODULI = [6, 44, 710] as const;
export type SpiralModulus = (typeof SPIRAL_MODULI)[number];

const CHECKPOINT_COUNT = 160;
const CHECKPOINT_START = 10;
const MEAN_BIN_COUNT = 60;
const CHAMPION_GAP = 6;

export interface PrimeSummary {
  readonly limit: number;
  readonly primeCount: number;
  readonly twinPairs: number;
  readonly largestGap: RecordGap;
  readonly sixTakeover: number | null;
  readonly occupied: Readonly<Record<SpiralModulus, number>>;
}

export interface PrimeStats {
  readonly primes: Uint32Array;
  readonly gaps: Uint16Array;
  readonly records: readonly RecordGap[];
  readonly checkpoints: readonly HistogramCheckpoint[];
  readonly meanBins: readonly MeanGapBin[];
  readonly summary: PrimeSummary;
}

export function computePrimeStats(limit: number): PrimeStats {
  const primes = sievePrimes(limit);
  const gaps = gapsOf(primes);
  const records = recordGaps(primes, gaps);
  return {
    primes,
    gaps,
    records,
    checkpoints: histogramCheckpoints(primes, gaps, logSpaced(CHECKPOINT_START, limit, CHECKPOINT_COUNT)),
    meanBins: binnedMeanGaps(primes, gaps, MEAN_BIN_COUNT),
    summary: {
      limit,
      primeCount: primes.length,
      twinPairs: twinPairCount(gaps),
      largestGap: records[records.length - 1],
      sixTakeover: soleChampionFrom(championTimeline(primes, gaps), CHAMPION_GAP),
      occupied: occupancy(primes),
    },
  };
}

function occupancy(primes: Uint32Array): Record<SpiralModulus, number> {
  const [six, fortyFour, sevenTen] = SPIRAL_MODULI.map((m) => occupiedResidues(primes, m));
  return { 6: six, 44: fortyFour, 710: sevenTen };
}

/** Strictly ascending integers from `from` to `to`, evenly spaced in log scale. */
export function logSpaced(from: number, to: number, count: number): number[] {
  const ratio = Math.log(to / from);
  const xs = Array.from({ length: count }, (_, i) => Math.round(from * Math.exp((ratio * i) / (count - 1))));
  return xs.filter((x, i) => i === 0 || x > xs[i - 1]);
}
