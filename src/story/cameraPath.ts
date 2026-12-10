export type Vec3 = readonly [number, number, number];

export interface CameraPose {
  readonly target: Vec3;
  /** Unit vector from the target towards the camera. */
  readonly direction: Vec3;
  readonly distance: number;
}

export function interpolatePose(from: CameraPose, to: CameraPose, t: number): CameraPose {
  if (t <= 0) return from;
  return {
    target: lerpVec(from.target, to.target, t),
    direction: normalize(lerpVec(from.direction, to.direction, t)),
    distance: from.distance * Math.pow(to.distance / from.distance, t),
  };
}

export function poseToPosition(pose: CameraPose): Vec3 {
  const [tx, ty, tz] = pose.target;
  const [dx, dy, dz] = pose.direction;
  return [tx + dx * pose.distance, ty + dy * pose.distance, tz + dz * pose.distance];
}

function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(...v) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}
