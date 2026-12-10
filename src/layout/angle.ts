export const TAU = Math.PI * 2;

/** Angle reduced into [0, 2π), computed in float64 so huge angles stay exact enough for the GPU. */
export function wrapAngle(angle: number): number {
  const wrapped = angle - TAU * Math.floor(angle / TAU);
  return wrapped >= TAU ? 0 : wrapped;
}

/** Integer n wound m per turn: its residue's position around the circle. */
export function residueAngle(n: number, modulus: number): number {
  return ((n % modulus) / modulus) * TAU;
}
