import { barLayout, type BarShape, type BarWindow } from '../layout/barLayouts';
import { pointLayout, type PointData, type PointShape } from '../layout/pointLayouts';

/** Explore windows are ~400 kB each; keep only a few so dragging the window slider cannot grow memory. */
export const BAR_CACHE_SIZE = 4;

/** Computes each layout once and hands back the same array afterwards. Bar layouts are least-recently-used. */
export class LayoutCache {
  private readonly points = new Map<string, Float32Array>();
  private readonly bars = new Map<string, Float32Array>();

  constructor(private readonly data: PointData) {}

  pointsFor(shape: PointShape): Float32Array {
    return memo(this.points, JSON.stringify(shape), () => pointLayout(this.data, shape));
  }

  barsFor(window: BarWindow, shape: BarShape): Float32Array {
    const key = JSON.stringify([window.start, window.count, window.origin, shape]);
    return memo(this.bars, key, () => barLayout(window, shape), BAR_CACHE_SIZE);
  }
}

function memo(cache: Map<string, Float32Array>, key: string, build: () => Float32Array, capacity = Infinity): Float32Array {
  const cached = cache.get(key);
  if (cached) {
    cache.delete(key);
    cache.set(key, cached);
    return cached;
  }
  const built = build();
  cache.set(key, built);
  if (cache.size > capacity) cache.delete(cache.keys().next().value!);
  return built;
}
