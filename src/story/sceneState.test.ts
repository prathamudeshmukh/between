import { describe, expect, it } from 'vitest';
import { BEATS, BEAT_WEIGHTS, sceneStateAt } from './sceneState';

const ctx = { limit: 10_000_000, primeCount: 664_579, reducedMotion: false };
const beatIndex = (id: string) => BEATS.findIndex((b) => b.id === id);

describe('sceneStateAt', () => {
  it('has the seven beats in the agreed order', () => {
    expect(BEATS.map((b) => b.id)).toEqual(['random', 'gaps', 'wind', 'champion', 'growth', 'spin', 'explore']);
    expect(BEAT_WEIGHTS).toHaveLength(7);
  });

  it('opens on the number line with no bars', () => {
    const state = sceneStateAt({ index: 0, local: 0 }, ctx);
    expect(state.points.to).toBe('line');
    expect(state.bars.opacity).toBe(0);
  });

  it('is part-way between skyline and helix in the middle of the wind beat', () => {
    const state = sceneStateAt({ index: beatIndex('wind'), local: 0.4 }, ctx);
    expect([state.bars.from, state.bars.to]).toEqual(['skyline', 'helix']);
    expect(state.bars.morph).toBeGreaterThan(0);
    expect(state.bars.morph).toBeLessThan(1);
  });

  it('snaps morphs to 0 or 1 when the user prefers reduced motion', () => {
    const state = sceneStateAt({ index: beatIndex('wind'), local: 0.4 }, { ...ctx, reducedMotion: true });
    expect([0, 1]).toContain(state.bars.morph);
  });

  it('sweeps the histogram across the champion beat', () => {
    expect(sceneStateAt({ index: beatIndex('champion'), local: 0.5 }, ctx).histogram.progress).toBeCloseTo(0.5, 1);
  });

  it('zooms out far enough at the end of the spin beat to frame every prime', () => {
    const full = sceneStateAt({ index: beatIndex('spin'), local: 1 }, ctx).camera.distance;
    const reduced = sceneStateAt({ index: beatIndex('spin'), local: 1 }, { ...ctx, limit: 1_000_000, primeCount: 78_498 }).camera.distance;
    expect(full).toBeGreaterThan(10_000_000);
    expect(full / reduced).toBeCloseTo(10);
  });

  it('walks the spin captions through 6, 44 and 710', () => {
    const spin = beatIndex('spin');
    const captions = [0.1, 0.55, 0.95].map((local) => sceneStateAt({ index: spin, local }, ctx).captionId);
    expect(captions).toEqual(['spin-6', 'spin-44', 'spin-710']);
  });

  it('hands control to the explorer on the last beat', () => {
    expect(sceneStateAt({ index: beatIndex('explore'), local: 0 }, ctx).explore).toBe(true);
    expect(sceneStateAt({ index: beatIndex('spin'), local: 0.9 }, ctx).explore).toBe(false);
  });
});
