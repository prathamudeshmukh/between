import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { exactPolarTarget, layoutTarget, pickNearest } from './picking';

function cameraLookingAtOrigin(): PerspectiveCamera {
  const camera = new PerspectiveCamera(40, 1, 0.1, 1000);
  camera.position.set(0, 0, 100);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera;
}

const screen = { width: 800, height: 800 };
// Two points on the number line: x = 0 (screen centre) and x = 20 (to the right).
const target = layoutTarget(new Float32Array([0, 0, 0, 20, 0, 0]), 3, false);

describe('pickNearest', () => {
  it('finds the point under the pointer', () => {
    expect(pickNearest(target, cameraLookingAtOrigin(), { ...screen, x: 400, y: 400 })).toBe(0);
  });

  it('returns null when nothing is within reach of the pointer', () => {
    expect(pickNearest(target, cameraLookingAtOrigin(), { ...screen, x: 10, y: 10 })).toBeNull();
  });

  it('uses the bar tip when lengths are included', () => {
    const bars = layoutTarget(new Float32Array([0, 0, 0, 30, 1]), 5, true);
    const camera = cameraLookingAtOrigin();
    const tipY = 400 - (30 / (100 * Math.tan((20 * Math.PI) / 180))) * 400;
    expect(pickNearest(bars, camera, { ...screen, x: 400, y: tipY })).toBe(0);
  });
});

describe('exactPolarTarget', () => {
  it('positions primes at (0, p cos p, p sin p) in float64', () => {
    const out: [number, number, number] = [0, 0, 0];
    exactPolarTarget(new Uint32Array([7])).positionOf(0, out);
    expect(out).toEqual([0, 7 * Math.cos(7), 7 * Math.sin(7)]);
  });
});
