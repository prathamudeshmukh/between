import { Matrix4, type PerspectiveCamera } from 'three';
import { toWorld } from '../layout/toWorld';

export type Vec3Out = [number, number, number];

/** Anything pickable: how many items, and where item i is in world space. */
export interface PickTarget {
  readonly count: number;
  readonly positionOf: (index: number, out: Vec3Out) => void;
}

const PICK_RADIUS_PX = 14;
const viewProjection = new Matrix4();
const scratch: Vec3Out = [0, 0, 0];

/** Pick target for flat (x, angle, radius[, length…]) layouts; bars add their length so the tip is picked. */
export function layoutTarget(layout: Float32Array, stride: number, includeLength: boolean): PickTarget {
  return {
    count: layout.length / stride,
    positionOf: (i, out) => {
      const base = i * stride;
      const radius = layout[base + 2] + (includeLength ? layout[base + 3] : 0);
      const [x, y, z] = toWorld(layout[base], layout[base + 1], radius);
      out[0] = x;
      out[1] = y;
      out[2] = z;
    },
  };
}

/** Polar plot positions computed in float64, so picking stays exact far out on the rays. */
export function exactPolarTarget(primes: Uint32Array): PickTarget {
  return {
    count: primes.length,
    positionOf: (i, out) => {
      const p = primes[i];
      out[0] = 0;
      out[1] = p * Math.cos(p);
      out[2] = p * Math.sin(p);
    },
  };
}

/** Index of the item whose projected position is nearest the pointer, within a small radius. */
export function pickNearest(target: PickTarget, camera: PerspectiveCamera, pointer: { x: number; y: number; width: number; height: number }): number | null {
  const e = viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
  let best: number | null = null;
  let bestDistance = PICK_RADIUS_PX * PICK_RADIUS_PX;
  for (let i = 0; i < target.count; i++) {
    target.positionOf(i, scratch);
    const [x, y, z] = scratch;
    const w = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (w <= 0) continue;
    const dx = (((e[0] * x + e[4] * y + e[8] * z + e[12]) / w + 1) / 2) * pointer.width - pointer.x;
    const dy = ((1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w) / 2) * pointer.height - pointer.y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }
  return best;
}
