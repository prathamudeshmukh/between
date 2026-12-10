import type { PrimeSummary } from '../math/stats';
import { fillTemplate, type CaptionValues } from './captions';

export interface Caption {
  readonly id: string;
  readonly title: string;
  readonly body: string;
}

export const CAPTIONS: readonly Caption[] = [
  {
    id: 'random',
    title: 'Primes look random.',
    body: 'Here are the first primes on the number line. 2, 3, 5, 7 come close together, then 23 to 29 is a jump of six, then 29 and 31 sit side by side. There is no obvious rhythm.',
  },
  {
    id: 'gaps',
    title: 'Measure the gaps.',
    body: 'Fill the space from each prime to the next with a square as wide and tall as the gap. The smallest squares are twin primes, a gap of 2: there are {twinPairs} twin pairs below {limitLabel}. Amber squares are records, wider than every gap before them.',
  },
  {
    id: 'wind',
    title: 'Wind it up.',
    body: 'Coil the number line six integers per turn. Multiples of 2 and 3 take four of the six spokes, so every prime after 3 lands on the other {occupied6}: p ≡ 1 (cyan) or p ≡ 5 (violet) mod 6.',
  },
  {
    id: 'champion',
    title: 'Which gap wins?',
    body: 'Count every gap as we sweep upward. At first 2 and 4 trade the lead, but from {sixTakeover} onward 6 is the most common gap and never gives it back. A gap of 6 keeps a prime clear of both the 2 and the 3 sieve.',
  },
  {
    id: 'growth',
    title: 'Gaps grow, slowly.',
    body: 'All {primeCount} primes below {limitLabel}, plotted as (p, gap). The stripes are the even gaps. The line is ln p: near any p, the average gap is about ln p. The tallest point is a gap of {largestGap} after {largestGapPrime}.',
  },
  {
    id: 'spin-6',
    title: 'Now spin it.',
    body: 'Put each prime at radius p and angle p radians. Six radians is just short of a full turn, so n, n + 6, n + 12… drift into 6 slow spirals. The primes use only {occupied6} of them, the same two spokes as before.',
  },
  {
    id: 'spin-44',
    title: 'Zoom out: 44 arms.',
    body: '44 radians is very nearly 7 full turns, so the spirals regroup into 44 arms. Primes fill only the {occupied44} arms whose residue shares no factor with 44.',
  },
  {
    id: 'spin-710',
    title: 'Further: 710 rays.',
    body: '710 radians is 113 turns almost exactly (355/113 ≈ π). The arms straighten into 710 rays, and the primes light {occupied710} of them.{tierNote}',
  },
  {
    id: 'explore',
    title: 'Your turn.',
    body: 'Drag to orbit, scroll to zoom, switch views below, and hover any prime to read its gap.',
  },
];


export function captionValues(summary: PrimeSummary, limitLabel: string, reducedTier = false): CaptionValues {
  return {
    limitLabel,
    primeCount: summary.primeCount,
    twinPairs: summary.twinPairs,
    largestGap: summary.largestGap.gap,
    largestGapPrime: summary.largestGap.prime,
    sixTakeover: summary.sixTakeover ?? '—',
    occupied6: summary.occupied[6],
    occupied44: summary.occupied[44],
    occupied710: summary.occupied[710],
    tierNote: reducedTier ? ` On this device we stop at ${limitLabel}, so the rays are fainter than on a desktop.` : '',
  };
}

export function renderCaptions(values: CaptionValues): Caption[] {
  return CAPTIONS.map((c) => ({ ...c, title: fillTemplate(c.title, values), body: fillTemplate(c.body, values) }));
}
