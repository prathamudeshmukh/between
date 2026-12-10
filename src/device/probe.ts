import { chooseTier, forcedTier, type DeviceTier } from './tier';

const PROBE_FRAMES = 16;

/** Median time between animation frames: a rough signal for slow or throttled devices. */
function probeFrameTime(): Promise<number> {
  return new Promise((resolve) => {
    const deltas: number[] = [];
    let last = performance.now();
    const tick = (now: number) => {
      deltas.push(now - last);
      last = now;
      if (deltas.length < PROBE_FRAMES) requestAnimationFrame(tick);
      else resolve(deltas.sort((a, b) => a - b)[Math.floor(deltas.length / 2)]);
    };
    requestAnimationFrame(tick);
  });
}

export async function detectTier(): Promise<DeviceTier> {
  return chooseTier({
    screenWidth: Math.min(window.screen.width, window.innerWidth),
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    probeFrameMs: await probeFrameTime(),
    forced: forcedTier(window.location.search),
  });
}
