import { TAU, wrapAngle } from './angle';
import { toWorld } from './toWorld';

export interface ArmSpec {
  readonly residue: number;
  readonly modulus: number;
  readonly maxRadius: number;
  readonly samplesPerStep: number;
}

/**
 * The smooth curve through k, k + m, k + 2m… in the polar plot (r = n, θ = n).
 * Each step of m adds m to the radius and turns by m − 2π·round(m / 2π): the small leftover angle.
 */
export function spiralArm(spec: ArmSpec): Float32Array {
  const drift = spec.modulus - TAU * Math.round(spec.modulus / TAU);
  const steps = Math.floor((spec.maxRadius - spec.residue) / spec.modulus);
  const count = steps * spec.samplesPerStep + 1;
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const s = i / spec.samplesPerStep;
    const radius = spec.residue + spec.modulus * s;
    points.set(toWorld(0, wrapAngle(spec.residue + drift * s), radius), i * 3);
  }
  return points;
}

export function isCoprime(a: number, b: number): boolean {
  let [x, y] = [a, b];
  while (y !== 0) [x, y] = [y, x % y];
  return x === 1;
}
