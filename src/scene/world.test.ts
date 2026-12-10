import { describe, expect, it } from 'vitest';
import { Scene } from 'three';
import { computePrimeStats } from '../math/stats';
import { FULL_TIER } from '../device/tier';
import { sceneStateAt } from '../story/sceneState';
import { World } from './world';
import type { Stage } from './stage';

const stats = computePrimeStats(1_000_000);
const stageStub = { scene: new Scene(), pixelRatio: 1 } as unknown as Stage;
const tier = { ...FULL_TIER, maxBars: 500 };

function barGapAttribute(world: World): Float32Array {
  const mesh = world.bars.object;
  return mesh.geometry.getAttribute('aGap').array as Float32Array;
}

describe('World', () => {
  it('restores the story window after explore moved the bars far up the number line', () => {
    const world = new World(stageStub, stats, tier);
    const start = 70_000;
    world.setBarWindow({ primes: stats.primes, gaps: stats.gaps, start, count: tier.maxBars, origin: stats.primes[start] });
    world.showStory(sceneStateAt({ index: 1, local: 1 }, { limit: 1_000_000, primeCount: stats.primes.length, reducedMotion: false }));
    expect(Array.from(barGapAttribute(world).slice(0, 4))).toEqual([1, 2, 2, 4]);
  });
});
