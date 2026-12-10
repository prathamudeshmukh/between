/**
 * Float32 cannot place a point at radius 10⁷ more precisely than about a unit, and a float32 angle
 * near 2π is off by several units at that radius. Zoomed in on the outer rays, that shows as jitter.
 * Fix: compute positions in float64, send them as float32 high + low parts, and draw relative to a
 * centre that is split the same way (the "relative to centre" technique).
 */
export function splitDouble(value: number): [number, number] {
  const high = Math.fround(value);
  return [high, value - high];
}

export interface ExactPositions {
  /** (y, z) per prime, high and low parts. x is always 0 in the polar plot. */
  readonly high: Float32Array;
  readonly low: Float32Array;
}

export function exactPolarPositions(primes: Uint32Array): ExactPositions {
  const high = new Float32Array(primes.length * 2);
  const low = new Float32Array(primes.length * 2);
  primes.forEach((p, i) => {
    [high[i * 2], low[i * 2]] = splitDouble(p * Math.cos(p));
    [high[i * 2 + 1], low[i * 2 + 1]] = splitDouble(p * Math.sin(p));
  });
  return { high, low };
}

/** A column-major view matrix rewritten for world coordinates measured from `centre`. */
export function relativeView(view: readonly number[], centre: readonly [number, number, number]): number[] {
  const [cx, cy, cz] = centre;
  const shifted = [...view];
  shifted[12] = view[12] + view[0] * cx + view[4] * cy + view[8] * cz;
  shifted[13] = view[13] + view[1] * cx + view[5] * cy + view[9] * cz;
  shifted[14] = view[14] + view[2] * cx + view[6] * cy + view[10] * cz;
  return shifted;
}
