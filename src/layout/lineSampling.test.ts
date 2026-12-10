import { describe, expect, it } from 'vitest';
import { lineSampling, MAX_LINE_VERTICES } from './lineSampling';

describe('lineSampling', () => {
  it('covers the whole span the bars occupy', () => {
    const { count, step } = lineSampling(320_000, 6);
    expect((count - 1) * step).toBeGreaterThanOrEqual(320_000);
  });

  it('samples a tight coil finely when the span is short', () => {
    expect(lineSampling(4_000, 6).step).toBeLessThanOrEqual(0.25);
  });

  it('never exceeds the vertex budget', () => {
    expect(lineSampling(10_000_000, 6).count).toBeLessThanOrEqual(MAX_LINE_VERTICES);
  });

  it('rejects a non-positive span', () => {
    expect(() => lineSampling(0, 6)).toThrow(RangeError);
  });
});
