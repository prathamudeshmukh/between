/** Vertices per full turn of the coil: enough for it to read as round. */
const SAMPLES_PER_TURN = 36;
const MAX_SAMPLES_PER_UNIT = 10;
export const MAX_LINE_VERTICES = 1_500_000;

export interface LineSampling {
  readonly count: number;
  /** Distance along the number line between vertices. */
  readonly step: number;
}

/** How finely to sample the number line so it spans `span` units within a fixed vertex budget. */
export function lineSampling(span: number, modulus: number): LineSampling {
  if (!(span > 0)) throw new RangeError(`Line span must be positive, got ${span}`);
  const wanted = Math.min(MAX_SAMPLES_PER_UNIT, SAMPLES_PER_TURN / modulus);
  const perUnit = Math.min(wanted, (MAX_LINE_VERTICES - 1) / span);
  return { count: Math.ceil(span * perUnit) + 1, step: 1 / perUnit };
}
