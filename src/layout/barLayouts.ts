import { residueAngle } from './angle';

/** Per bar: x along the number line, angle around it, radius from it, length (gap), width along x. */
export const BAR_STRIDE = 5;
const HELIX_LENGTH_SCALE = 0.5;
const HELIX_BAR_WIDTH = 0.6;

export interface BarWindow {
  readonly primes: Uint32Array;
  readonly gaps: Uint16Array;
  /** Index of the first gap shown. */
  readonly start: number;
  readonly count: number;
  /** Subtracted from x so large p stays precise in float32. */
  readonly origin: number;
}

export type BarShape = { kind: 'flat' } | { kind: 'skyline' } | { kind: 'helix'; modulus: number };

/** The coil radius grows with the modulus so the spokes stay legible. */
export function helixRadius(modulus: number): number {
  return modulus / 2;
}

export function barLayout(window: BarWindow, shape: BarShape): Float32Array {
  const count = Math.max(0, Math.min(window.count, window.gaps.length - window.start));
  const layout = new Float32Array(count * BAR_STRIDE);
  for (let i = 0; i < count; i++) {
    const index = window.start + i;
    layout.set(barValues(window.primes[index], window.gaps[index], window.origin, shape), i * BAR_STRIDE);
  }
  return layout;
}

function barValues(prime: number, gap: number, origin: number, shape: BarShape): number[] {
  if (shape.kind === 'helix') {
    const angle = residueAngle(prime, shape.modulus);
    return [prime - origin, angle, helixRadius(shape.modulus), gap * HELIX_LENGTH_SCALE, HELIX_BAR_WIDTH];
  }
  const height = shape.kind === 'skyline' ? gap : 0;
  return [prime + gap / 2 - origin, 0, 0, height, gap];
}
