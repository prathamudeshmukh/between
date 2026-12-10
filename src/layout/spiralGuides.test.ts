import { describe, expect, it } from 'vitest';
import { spiralArm, isCoprime } from './spiralGuides';
import { toWorld } from './toWorld';
import { wrapAngle } from './angle';

describe('spiralArm', () => {
  it('passes through every integer k + m·s of its residue class', () => {
    const arm = spiralArm({ residue: 5, modulus: 44, maxRadius: 500, samplesPerStep: 4 });
    const n = 5 + 44 * 3;
    const [x, y, z] = toWorld(0, wrapAngle(n), n);
    const sample = arm.subarray(3 * 4 * 3, 3 * 4 * 3 + 3);
    expect([sample[0], sample[1], sample[2]].map((v) => Math.round(v))).toEqual([x, y, z].map((v) => Math.round(v)));
  });

  it('stops at the requested radius', () => {
    const arm = spiralArm({ residue: 1, modulus: 6, maxRadius: 61, samplesPerStep: 1 });
    expect(arm.length / 3).toBe(11);
  });
});

describe('isCoprime', () => {
  it('detects shared factors', () => {
    expect([isCoprime(5, 6), isCoprime(4, 6), isCoprime(21, 44), isCoprime(22, 44)]).toEqual([true, false, true, false]);
  });
});
