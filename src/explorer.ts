import { animate } from 'motion';
import { BAR_STRIDE, helixRadius, type BarWindow } from './layout/barLayouts';
import { POINT_STRIDE } from './layout/pointLayouts';
import { blendLayouts } from './layout/blend';
import { interpolatePose } from './story/cameraPath';
import { explorePose, type ExploreView } from './story/explorePoses';
import { polarPointLook, visibleRadius, type PointLook } from './story/polarLook';
import { exactPolarTarget, layoutTarget, pickNearest, type PickTarget } from './scene/picking';
import type { LayoutRef } from './scene/primePoints';
import type { Stage } from './scene/stage';
import type { World } from './scene/world';
import type { Readout } from './ui/readout';
import type { ExploreSettings } from './ui/explorePanel';

const TRANSITION = { duration: 1.4, ease: [0.65, 0, 0.35, 1] } as const;
const SCATTER_POINT = { size: 1.2, opacity: 0.85 } as const;
const LINE_OPACITY = 0.3;
const FADE_FLOOR = 0.05;
const BAR_SPEC = { stride: BAR_STRIDE, angleOffset: 1 } as const;
const POINT_SPEC = { stride: POINT_STRIDE, angleOffset: 1 } as const;
const BLEND_KEY = 'mid-morph';

type Pick = { readonly target: PickTarget; readonly indexOffset: number };
/** What the GPU is currently blending between, so an interrupted transition can continue from where it is. */
type Shown = { readonly kind: 'bars' | 'points'; readonly from: Float32Array; readonly to: Float32Array; readonly windowStart: number };

const isBarView = (view: ExploreView) => view === 'skyline' || view === 'helix';

function onlyColourChanged(previous: ExploreSettings, next: ExploreSettings): boolean {
  return previous.view === next.view && previous.modulus === next.modulus && previous.windowStart === next.windowStart;
}

/** Free-explore mode: user-driven views, animated with Motion, plus hover picking. */
export class Explorer {
  private transition: { stop: () => void } | null = null;
  private pick: Pick | null = null;
  private pointer: { x: number; y: number } | null = null;
  private view: ExploreView | null = null;
  private shown: Shown | null = null;
  private progress = 1;
  private lineMorph = 0;
  private lastPickKey = '';

  constructor(
    private readonly stage: Stage,
    private readonly world: World,
    private readonly readout: Readout,
    private readonly reducedMotion: boolean,
  ) {}

  private get transitioning(): boolean {
    return this.progress < 1;
  }

  apply(next: ExploreSettings, previous: ExploreSettings | null): void {
    this.world.setColorMode(next.colorMode);
    if (previous && onlyColourChanged(previous, next)) return;
    this.transition?.stop();
    const step = isBarView(next.view) ? this.showBars(next, previous) : this.showPoints(next, previous);
    this.view = next.view;
    this.lastPickKey = '';
    this.readout.hide();
    this.world.points.hideExactPolar();
    // Bars are drawn relative to the window start, so a new window never needs the camera to move.
    const moveCamera = !previous || previous.view !== next.view || previous.modulus !== next.modulus;
    const fromPose = this.stage.currentPose();
    const toPose = explorePose(next, this.world.stats.summary.limit);
    this.stage.controls.enabled = false;
    const update = (t: number) => {
      this.progress = t;
      if (moveCamera) this.stage.applyPose(interpolatePose(fromPose, toPose, t));
      step(t);
    };
    if (this.reducedMotion) {
      update(1);
      this.stage.controls.enabled = true;
      return;
    }
    update(0);
    this.transition = animate(0, 1, { ...TRANSITION, onUpdate: update, onComplete: () => this.settle(update) });
  }

  private settle(update: (t: number) => void): void {
    update(1);
    this.stage.controls.enabled = true;
  }

  leave(): void {
    this.transition?.stop();
    this.transition = null;
    this.progress = 1;
    this.view = null;
    this.shown = null;
    this.stage.controls.enabled = false;
    this.pointer = null;
    this.readout.hide();
    this.world.points.hideExactPolar();
  }

  setPointer(pointer: { x: number; y: number } | null): void {
    this.pointer = pointer;
    if (!pointer) this.readout.hide();
  }

  /** Called once per frame: keeps polar points legible and exact at any zoom, and picks at most once per frame. */
  tick(): void {
    if (this.view === 'polar' && !this.transitioning) {
      const look = this.polarLook();
      this.world.points.setLook({ morph: 1, size: look.size, opacity: look.opacity, additive: true });
      this.world.points.showExactPolar(this.stage.camera, this.stage.controls.target);
    }
    this.updateHover();
  }

  private polarLook(): PointLook {
    const distance = this.stage.camera.position.distanceTo(this.stage.controls.target);
    return polarPointLook(visibleRadius(distance), this.world.stats.summary);
  }

  private updateHover(): void {
    if (!this.pointer || !this.pick || this.transitioning) return;
    // Projecting every prime is costly; only re-pick when the pointer or the camera has moved.
    const key = `${this.pointer.x},${this.pointer.y},${this.stage.camera.matrixWorld.elements.join(',')}`;
    if (key === this.lastPickKey) return;
    this.lastPickKey = key;
    const index = pickNearest(this.pick.target, this.stage.camera, { ...this.pointer, width: window.innerWidth, height: window.innerHeight });
    if (index === null) {
      this.readout.hide();
      return;
    }
    const { primes, gaps } = this.world.stats;
    const primeIndex = index + this.pick.indexOffset;
    const gap = primeIndex < gaps.length ? gaps[primeIndex] : null;
    this.readout.show({ prime: primes[primeIndex], gap, isRecord: this.world.recordIndices.has(primeIndex) }, this.pointer);
  }

  private showBars(next: ExploreSettings, previous: ExploreSettings | null): (t: number) => void {
    const { primes, gaps } = this.world.stats;
    const count = Math.min(this.world.tier.maxBars, gaps.length - next.windowStart);
    const window: BarWindow = { primes, gaps, start: next.windowStart, count, origin: primes[next.windowStart] };
    const to = this.world.cache.barsFor(window, this.world.barShape(next.view === 'helix' ? 'helix' : 'skyline', next.modulus));
    const from = this.barsFrom(window, next, previous) ?? to;
    this.world.setBarWindow(window);
    this.world.useBarArrays(from, to);
    this.shown = { kind: 'bars', from, to, windowStart: next.windowStart };
    this.pick = { target: layoutTarget(to, BAR_STRIDE, true), indexOffset: next.windowStart };
    this.world.points.setLook({ morph: 1, size: 0, opacity: 0, additive: true });
    this.world.curve.setOpacity(0);
    this.world.line.setSpan(primes[next.windowStart + count] - window.origin, next.modulus);
    const line = { modulus: next.modulus, radius: helixRadius(next.modulus), originMod: window.origin % next.modulus };
    const [lineFrom, lineTo] = [this.lineMorph, next.view === 'helix' ? 1 : 0];
    const fades = from === to;
    return (t) => {
      this.lineMorph = lineFrom + (lineTo - lineFrom) * t;
      this.world.bars.setLook({ morph: fades ? 1 : t, opacity: fades ? t : 1 });
      this.world.line.setLook({ ...line, morph: this.lineMorph, opacity: LINE_OPACITY * (fades ? t : 1) });
    };
  }

  /** Where the bars visibly are now: mid-morph if interrupted, else the previous view in the same window. */
  private barsFrom(window: BarWindow, next: ExploreSettings, previous: ExploreSettings | null): Float32Array | null {
    const shown = this.shown;
    if (shown?.kind === 'bars' && shown.windowStart === next.windowStart && this.transitioning) {
      return blendLayouts(shown.from, shown.to, this.progress, BAR_SPEC);
    }
    if (!previous || !isBarView(previous.view) || previous.windowStart !== next.windowStart) return null;
    return this.world.cache.barsFor(window, this.world.barShape(previous.view === 'helix' ? 'helix' : 'skyline', previous.modulus));
  }

  private showPoints(next: ExploreSettings, previous: ExploreSettings | null): (t: number) => void {
    const to = this.world.pointRef(this.world.pointShape(next.view === 'scatter' ? 'scatter' : 'polar'));
    const from = this.pointsFrom(previous) ?? to;
    this.world.usePointRefs(from, to);
    this.shown = { kind: 'points', from: from.values, to: to.values, windowStart: 0 };
    this.pick = { target: next.view === 'polar' ? exactPolarTarget(this.world.stats.primes) : layoutTarget(to.values, POINT_STRIDE, false), indexOffset: 0 };
    this.world.bars.setLook({ morph: 1, opacity: 0 });
    this.world.line.setLook({ morph: 0, opacity: 0, modulus: next.modulus, radius: helixRadius(next.modulus), originMod: 0 });
    this.lineMorph = 0;
    const fades = from.values === to.values;
    return (t) => {
      const look = next.view === 'polar' ? this.polarLook() : SCATTER_POINT;
      const opacity = fades ? look.opacity * Math.max(t, FADE_FLOOR) : look.opacity;
      this.world.points.setLook({ morph: fades ? 1 : t, size: look.size, opacity, additive: next.view === 'polar' });
      this.world.curve.setOpacity(next.view === 'scatter' ? t : 0);
    };
  }

  /** Where the points visibly are now: mid-morph if interrupted, else the previous point view. */
  private pointsFrom(previous: ExploreSettings | null): LayoutRef | null {
    const shown = this.shown;
    if (shown?.kind === 'points' && this.transitioning) {
      return { key: BLEND_KEY, values: blendLayouts(shown.from, shown.to, this.progress, POINT_SPEC) };
    }
    if (!previous || isBarView(previous.view)) return null;
    return this.world.pointRef(this.world.pointShape(previous.view === 'scatter' ? 'scatter' : 'polar'));
  }
}
