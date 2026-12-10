export interface HistogramCheckpoint {
  /** Gaps whose closing prime is ≤ x are counted. */
  readonly x: number;
  /** counts[g] = how many gaps of size g. */
  readonly counts: Uint32Array;
}

export interface ChampionChange {
  /** The prime closing the gap that changed the leaders. */
  readonly x: number;
  readonly champions: readonly number[];
}

export function maxGapOf(gaps: Uint16Array): number {
  let max = 0;
  for (const gap of gaps) if (gap > max) max = gap;
  return max;
}

export function histogramCheckpoints(
  primes: Uint32Array,
  gaps: Uint16Array,
  xs: readonly number[],
): HistogramCheckpoint[] {
  assertAscending(xs);
  const running = new Uint32Array(maxGapOf(gaps) + 1);
  const checkpoints: HistogramCheckpoint[] = [];
  let i = 0;
  for (const x of xs) {
    for (; i < gaps.length && primes[i + 1] <= x; i++) running[gaps[i]]++;
    checkpoints.push({ x, counts: running.slice() });
  }
  return checkpoints;
}

function assertAscending(xs: readonly number[]): void {
  xs.forEach((x, i) => {
    if (i > 0 && x <= xs[i - 1]) throw new RangeError('Checkpoint x values must be strictly ascending');
  });
}

/** Every gap tied for the highest count. */
export function championsOf(counts: Uint32Array): number[] {
  const top = Math.max(...counts);
  return [...counts.keys()].filter((gap) => counts[gap] === top && top > 0);
}

/** Each moment the set of most frequent gaps ("jumping champions") changes. */
export function championTimeline(primes: Uint32Array, gaps: Uint16Array): ChampionChange[] {
  const counts = new Uint32Array(maxGapOf(gaps) + 1);
  const timeline: ChampionChange[] = [];
  let top = 0;
  let leaders: number[] = [];
  for (let i = 0; i < gaps.length; i++) {
    const gap = gaps[i];
    const count = ++counts[gap];
    if (count < top) continue;
    leaders = count > top ? [gap] : [...leaders, gap].sort((a, b) => a - b);
    top = count;
    if (!sameLeaders(timeline.at(-1)?.champions, leaders)) timeline.push({ x: primes[i + 1], champions: leaders });
  }
  return timeline;
}

function sameLeaders(previous: readonly number[] | undefined, next: readonly number[]): boolean {
  return previous !== undefined && previous.length === next.length && previous.every((g, i) => g === next[i]);
}

/** The x from which `gap` stays the sole champion to the end of the range, or null. */
export function soleChampionFrom(timeline: readonly ChampionChange[], gap: number): number | null {
  const last = timeline.at(-1);
  const isSoleWinner = last !== undefined && last.champions.length === 1 && last.champions[0] === gap;
  return isSoleWinner ? last.x : null;
}
