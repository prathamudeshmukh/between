import type { RecordGap } from '../math/gaps';

export interface StoryCallout {
  readonly text: string;
  readonly world: readonly [number, number, number];
  readonly beat: string;
  readonly from: number;
  readonly to: number;
  readonly accent?: boolean;
}

/** The opening view spans roughly 0…190 on the number line. */
const VIEW_END = 190;
const TICK_STEP = 10;
const TICK_END = 140;
const TWIN_NEAR = 70;
const LABEL_LIFT = 1.5;
/** Twin squares are tiny, so their label floats clear of the neighbouring bars. */
const TWIN_LABEL_HEIGHT = 9;
const TICK_DROP = -3.2;

export function storyCallouts(primes: Uint32Array, gaps: Uint16Array, records: readonly RecordGap[]): StoryCallout[] {
  const ticks: StoryCallout[] = Array.from({ length: TICK_END / TICK_STEP + 1 }, (_, i) => ({
    text: String(i * TICK_STEP),
    world: [i * TICK_STEP, TICK_DROP, 0],
    beat: 'random',
    from: 0,
    to: 1,
  }));
  return [...ticks, ...gapCallouts(primes, gaps, records)];
}

function gapCallouts(primes: Uint32Array, gaps: Uint16Array, records: readonly RecordGap[]): StoryCallout[] {
  const callouts: StoryCallout[] = [];
  const record = [...records].reverse().find((r) => r.prime + r.gap < VIEW_END);
  if (record) {
    callouts.push({
      text: `record gap: ${record.gap} after ${record.prime}`,
      world: [record.prime + record.gap / 2, record.gap + LABEL_LIFT, 0],
      beat: 'gaps',
      from: 0.5,
      to: 1,
      accent: true,
    });
  }
  const twin = primes.findIndex((p, i) => p >= TWIN_NEAR && gaps[i] === 2);
  if (twin >= 0) {
    callouts.push({ text: `twin primes ${primes[twin]}, ${primes[twin + 1]}`, world: [primes[twin] + 1, TWIN_LABEL_HEIGHT, 0], beat: 'gaps', from: 0.5, to: 1 });
  }
  return callouts;
}
