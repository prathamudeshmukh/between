import { describe, expect, it } from 'vitest';
import { chooseTier, forcedTier, FULL_TIER, REDUCED_TIER } from './tier';

const desktop = { screenWidth: 1600, coarsePointer: false, probeFrameMs: 8, forced: null };

describe('chooseTier', () => {
  it('gives a capable desktop the full 10^7 tier', () => {
    expect(chooseTier(desktop)).toBe(FULL_TIER);
  });

  it('drops to the reduced tier on small touch screens or slow frames', () => {
    expect(chooseTier({ ...desktop, screenWidth: 400, coarsePointer: true })).toBe(REDUCED_TIER);
    expect(chooseTier({ ...desktop, probeFrameMs: 40 })).toBe(REDUCED_TIER);
  });

  it('honours an explicit override', () => {
    expect(chooseTier({ ...desktop, forced: 'reduced' })).toBe(REDUCED_TIER);
    expect(chooseTier({ ...desktop, probeFrameMs: 40, forced: 'full' })).toBe(FULL_TIER);
  });
});

describe('forcedTier', () => {
  it('reads a valid ?tier= override and ignores anything else', () => {
    expect([forcedTier('?tier=reduced'), forcedTier('?tier=full'), forcedTier('?tier=ultra'), forcedTier('')]).toEqual(['reduced', 'full', null, null]);
  });
});
