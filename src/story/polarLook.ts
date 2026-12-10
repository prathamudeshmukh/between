/** Vertical field of view of the scene camera, in degrees. */
export const CAMERA_FOV = 40;
/** Distance needed per unit of radius framed. */
export const FRAME_FACTOR = 1 / Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180);

const NEAR = { radius: 450, size: 3.4, opacity: 1 } as const;
const MIDDLE = { radius: 9_000, size: 2.2, opacity: 0.95 } as const;
const FAR_SIZE = 1.1;
/** About this many overlapping additive points saturate; scale opacity down past it. */
const SATURATION_COUNT = 100_000;
const FAR_OPACITY_CAP = 0.7;

export interface PointLook {
  readonly size: number;
  readonly opacity: number;
}

export function visibleRadius(cameraDistance: number): number {
  return cameraDistance / FRAME_FACTOR;
}

/** Point size and opacity for the polar plot, given how much of it is in view. */
export function polarPointLook(radius: number, range: { limit: number; primeCount: number }): PointLook {
  const far = { radius: range.limit, size: FAR_SIZE, opacity: Math.min(FAR_OPACITY_CAP, SATURATION_COUNT / range.primeCount) };
  if (radius <= NEAR.radius) return { size: NEAR.size, opacity: NEAR.opacity };
  const [from, to] = radius <= MIDDLE.radius ? [NEAR, MIDDLE] : [MIDDLE, far];
  const t = Math.min(1, Math.log(radius / from.radius) / Math.log(to.radius / from.radius));
  return { size: from.size + (to.size - from.size) * t, opacity: from.opacity + (to.opacity - from.opacity) * t };
}
