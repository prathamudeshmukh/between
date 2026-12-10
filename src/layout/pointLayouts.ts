import { residueAngle, wrapAngle } from './angle';
import { helixRadius } from './barLayouts';

/** Per point: x along the number line, angle around it, radius from it. */
export const POINT_STRIDE = 3;
/** World width of the (p, gap) scatter, whatever the limit. */
export const SCATTER_WIDTH = 240;
/** World height per unit of gap in the scatter. */
export const SCATTER_GAP_SCALE = 0.5;

export interface PointData {
  readonly primes: Uint32Array;
  readonly gaps: Uint16Array;
}

export type PointShape =
  | { kind: 'line' }
  | { kind: 'helix'; modulus: number }
  | { kind: 'scatter'; limit: number }
  | { kind: 'polar' };

export function pointLayout(data: PointData, shape: PointShape): Float32Array {
  const layout = new Float32Array(data.primes.length * POINT_STRIDE);
  for (let i = 0; i < data.primes.length; i++) {
    layout.set(pointValues(data.primes[i], data.gaps[i] ?? 0, shape), i * POINT_STRIDE);
  }
  return layout;
}

function pointValues(prime: number, gap: number, shape: PointShape): number[] {
  switch (shape.kind) {
    case 'line':
      return [prime, 0, 0];
    case 'helix':
      return [prime, residueAngle(prime, shape.modulus), helixRadius(shape.modulus)];
    case 'scatter':
      return [(prime / shape.limit) * SCATTER_WIDTH, 0, gap * SCATTER_GAP_SCALE];
    case 'polar':
      return [0, wrapAngle(prime), prime];
  }
}
