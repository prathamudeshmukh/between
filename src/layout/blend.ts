import { TAU, wrapAngle } from './angle';

export interface LayoutSpec {
  readonly stride: number;
  /** Which value in each record is an angle (blended the short way round). */
  readonly angleOffset: number;
}

/** What the GPU is showing at morph t, as a new layout: lets an interrupted transition continue from there. */
export function blendLayouts(from: Float32Array, to: Float32Array, t: number, spec: LayoutSpec): Float32Array {
  if (from.length !== to.length) throw new RangeError(`Cannot blend layouts of length ${from.length} and ${to.length}`);
  const blended = new Float32Array(from.length);
  for (let i = 0; i < from.length; i++) {
    const isAngle = i % spec.stride === spec.angleOffset;
    blended[i] = isAngle ? blendAngle(from[i], to[i], t) : from[i] + (to[i] - from[i]) * t;
  }
  return blended;
}

function blendAngle(from: number, to: number, t: number): number {
  const delta = wrapAngle(to - from + Math.PI) - Math.PI;
  return wrapAngle(from + delta * t) % TAU;
}
