import { describe, expect, it } from 'vitest';
import { blendLayouts } from './blend';
import { TAU } from './angle';

describe('blendLayouts', () => {
  it('freezes a layout part-way through a morph', () => {
    const from = new Float32Array([0, 0, 2]);
    const to = new Float32Array([10, 0, 4]);
    expect(Array.from(blendLayouts(from, to, 0.25, { stride: 3, angleOffset: 1 }))).toEqual([2.5, 0, 2.5]);
  });

  it('turns angles the short way round, matching the shaders', () => {
    const from = new Float32Array([0, 0.1, 1]);
    const to = new Float32Array([0, TAU - 0.1, 1]);
    const [, angle] = blendLayouts(from, to, 0.5, { stride: 3, angleOffset: 1 });
    expect(Math.abs(angle) < 1e-6 || Math.abs(angle - TAU) < 1e-6).toBe(true);
  });

  it('rejects layouts of different lengths', () => {
    expect(() => blendLayouts(new Float32Array(3), new Float32Array(6), 0.5, { stride: 3, angleOffset: 1 })).toThrow(RangeError);
  });
});
