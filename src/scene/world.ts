import { helixRadius, type BarShape, type BarWindow } from '../layout/barLayouts';
import type { PointShape } from '../layout/pointLayouts';
import type { PrimeStats } from '../math/stats';
import type { DeviceTier } from '../device/tier';
import type { BarsKey, PointsKey, SceneState } from '../story/sceneState';
import { GapBars } from './gapBars';
import { GrowthCurve } from './growthCurve';
import { IntegerLine } from './integerLine';
import { IntegerCloud } from './integerCloud';
import { SpiralGuides } from './spiralGuides';
import { LayoutCache } from './layoutCache';
import { PrimePoints, type LayoutRef } from './primePoints';
import type { Stage } from './stage';
import { maxGapOf } from '../math/histogram';

const LINE_LENGTH = 4000;
const STORY_MODULUS = 6;
const GUIDE_RADIUS = { six: 420, fortyFour: 16_000 } as const;

/** All scene objects, plus the bookkeeping to swap layouts only when they change. */
export class World {
  readonly points: PrimePoints;
  readonly bars: GapBars;
  readonly line = new IntegerLine(LINE_LENGTH, STORY_MODULUS);
  readonly integers = new IntegerCloud();
  readonly guidesSix = new SpiralGuides(6, GUIDE_RADIUS.six);
  readonly guidesFortyFour = new SpiralGuides(44, GUIDE_RADIUS.fortyFour);
  readonly curve: GrowthCurve;
  readonly cache: LayoutCache;
  readonly recordIndices: ReadonlySet<number>;
  private pointsKey = '';
  private barsKey = '';
  private sliceStart = -1;

  constructor(stage: Stage, readonly stats: PrimeStats, readonly tier: DeviceTier) {
    this.recordIndices = new Set(stats.records.map((r) => r.index));
    const maxGap = maxGapOf(stats.gaps);
    this.cache = new LayoutCache(stats);
    this.points = new PrimePoints({ primes: stats.primes, gaps: stats.gaps, recordIndices: this.recordIndices, maxGap }, stage.pixelRatio);
    this.bars = new GapBars(tier.maxBars, maxGap);
    this.curve = new GrowthCurve(stats.summary.limit);
    stage.scene.add(this.line.object, this.bars.object, this.curve.object, this.integers.object, this.guidesSix.object, this.guidesFortyFour.object, this.points.object);
    this.setBarWindow(this.storyWindow);
  }

  get storyWindow(): BarWindow {
    return { primes: this.stats.primes, gaps: this.stats.gaps, start: 0, count: this.tier.maxBars, origin: 0 };
  }

  pointShape(key: PointsKey, modulus = STORY_MODULUS): PointShape {
    if (key === 'helix') return { kind: 'helix', modulus };
    if (key === 'scatter') return { kind: 'scatter', limit: this.stats.summary.limit };
    return { kind: key };
  }

  barShape(key: BarsKey, modulus = STORY_MODULUS): BarShape {
    return key === 'helix' ? { kind: 'helix', modulus } : { kind: key };
  }

  pointRef(shape: PointShape): LayoutRef {
    return { key: JSON.stringify(shape), values: this.cache.pointsFor(shape) };
  }

  usePointLayouts(from: PointShape, to: PointShape): void {
    const key = JSON.stringify([from, to]);
    if (key === this.pointsKey) return;
    this.pointsKey = key;
    this.points.setLayouts(this.pointRef(from), this.pointRef(to));
  }

  /** Explicit layouts (such as a frozen mid-morph blend); the next shape-based call re-applies. */
  usePointRefs(from: LayoutRef, to: LayoutRef): void {
    this.pointsKey = '';
    this.points.setLayouts(from, to);
  }

  useBarLayouts(window: BarWindow, from: BarShape, to: BarShape): void {
    const key = JSON.stringify([window.start, window.origin, from, to]);
    if (key === this.barsKey) return;
    this.barsKey = key;
    this.bars.setLayouts(this.cache.barsFor(window, from), this.cache.barsFor(window, to));
  }

  useBarArrays(from: Float32Array, to: Float32Array): void {
    this.barsKey = '';
    this.bars.setLayouts(from, to);
  }

  setBarWindow(window: BarWindow): void {
    if (window.start === this.sliceStart) return;
    this.sliceStart = window.start;
    const count = Math.min(window.count, window.gaps.length - window.start);
    this.bars.setSlice({ ...window, count, recordIndices: this.recordIndices });
  }

  setColorMode(mode: 'family' | 'gap'): void {
    this.points.setColorMode(mode);
    this.bars.setColorMode(mode);
  }

  showStory(state: SceneState): void {
    this.setBarWindow(this.storyWindow);
    this.line.setSpan(LINE_LENGTH, STORY_MODULUS);
    this.points.hideExactPolar();
    this.usePointLayouts(this.pointShape(state.points.from), this.pointShape(state.points.to));
    this.useBarLayouts(this.storyWindow, this.barShape(state.bars.from), this.barShape(state.bars.to));
    this.points.setLook(state.points);
    this.bars.setLook(state.bars);
    this.line.setLook({ morph: lineMorph(state), opacity: state.coilOpacity, modulus: STORY_MODULUS, radius: helixRadius(STORY_MODULUS), originMod: 0 });
    this.curve.setOpacity(state.curveOpacity);
    this.integers.setOpacity(state.integersOpacity);
    this.guidesSix.setOpacity(state.guides.six);
    this.guidesFortyFour.setOpacity(state.guides.fortyFour);
  }
}

/** The number line winds exactly as far as the bars do. */
function lineMorph(state: SceneState): number {
  if (state.bars.to !== 'helix') return 0;
  return state.bars.from === 'helix' ? 1 : state.bars.morph;
}
