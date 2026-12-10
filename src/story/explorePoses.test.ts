import { describe, expect, it } from 'vitest';
import { explorePose } from './explorePoses';

describe('explorePose', () => {
  it('backs further away from wider coils', () => {
    const narrow = explorePose({ view: 'helix', modulus: 6 }, 10_000_000);
    const wide = explorePose({ view: 'helix', modulus: 210 }, 10_000_000);
    expect(wide.distance).toBeGreaterThan(narrow.distance);
  });

  it('frames the whole polar disc for the given limit', () => {
    expect(explorePose({ view: 'polar', modulus: 6 }, 1_000_000).distance).toBeGreaterThan(1_000_000);
  });

  it('looks straight at the scatter and skyline', () => {
    expect(explorePose({ view: 'scatter', modulus: 6 }, 1_000_000).direction).toEqual([0, 0, 1]);
    expect(explorePose({ view: 'skyline', modulus: 6 }, 1_000_000).direction).toEqual([0, 0, 1]);
  });
});
