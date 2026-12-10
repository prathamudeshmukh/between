import { describe, expect, it } from 'vitest';
import { interpolatePose, poseToPosition, type CameraPose } from './cameraPath';

const near: CameraPose = { target: [0, 0, 0], direction: [0, 0, 1], distance: 10 };
const far: CameraPose = { target: [10, 0, 0], direction: [1, 0, 0], distance: 1000 };

describe('interpolatePose', () => {
  it('returns the endpoints at t = 0 and t = 1', () => {
    expect(interpolatePose(near, far, 0)).toEqual(near);
    expect(interpolatePose(near, far, 1).distance).toBeCloseTo(1000);
  });

  it('zooms geometrically so each scroll step feels the same', () => {
    expect(interpolatePose(near, far, 0.5).distance).toBeCloseTo(100);
  });

  it('keeps the view direction unit length mid-way', () => {
    const [x, y, z] = interpolatePose(near, far, 0.5).direction;
    expect(Math.hypot(x, y, z)).toBeCloseTo(1);
  });
});

describe('poseToPosition', () => {
  it('places the camera along the direction from the target', () => {
    expect(poseToPosition(far)).toEqual([1010, 0, 0]);
  });
});
