export interface BeatPosition {
  readonly index: number;
  /** Progress through this beat, 0 → 1. */
  readonly local: number;
}

/** Splits overall scroll progress across beats of the given relative lengths. */
export function resolveBeat(progress: number, weights: readonly number[]): BeatPosition {
  if (weights.length === 0 || weights.some((w) => w <= 0)) {
    throw new RangeError('Beat weights must be a non-empty list of positive numbers');
  }
  const total = weights.reduce((sum, w) => sum + w, 0);
  let remaining = clamp01(progress) * total;
  for (let index = 0; index < weights.length; index++) {
    if (remaining < weights[index]) return { index, local: remaining / weights[index] };
    remaining -= weights[index];
  }
  return { index: weights.length - 1, local: 1 };
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
