import { interpolatePose, type CameraPose, type Vec3 } from './cameraPath';
import { smoothstep, type BeatPosition } from './timeline';
import { FRAME_FACTOR, polarPointLook, visibleRadius } from './polarLook';

export type PointsKey = 'line' | 'helix' | 'scatter' | 'polar';
export type BarsKey = 'flat' | 'skyline' | 'helix';

export interface Morph<K> {
  readonly from: K;
  readonly to: K;
  readonly morph: number;
}

export interface SceneState {
  /** Additive blending makes sparse points glow; dense layouts (the scatter) need normal blending or they saturate. */
  readonly points: Morph<PointsKey> & { readonly size: number; readonly opacity: number; readonly additive: boolean };
  readonly bars: Morph<BarsKey> & { readonly opacity: number };
  readonly coilOpacity: number;
  /** Faint dots for every integer, so the spiral families read before the primes alone can show them. */
  readonly integersOpacity: number;
  /** Spiral-arm guides for the mod 6 and mod 44 families. */
  readonly guides: { readonly six: number; readonly fortyFour: number };
  readonly curveOpacity: number;
  readonly histogram: { readonly opacity: number; readonly progress: number };
  readonly camera: CameraPose;
  readonly captionId: string;
  readonly explore: boolean;
}

export interface StoryContext {
  readonly limit: number;
  readonly primeCount: number;
  readonly reducedMotion: boolean;
}

interface Beat {
  readonly id: string;
  readonly weight: number;
  readonly state: (local: number, ctx: StoryContext) => SceneState;
}

const FRONT: Vec3 = [0, 0, 1];
const OBLIQUE: Vec3 = [-0.62, 0.42, 0.66];
const SIDE_ON: Vec3 = [1, 0, 0];

export const POSE = {
  line: { target: [52, 0, 0], direction: FRONT, distance: 120 },
  lineDrift: { target: [58, 4, 0], direction: FRONT, distance: 125 },
  skyline: { target: [96, 14, 0], direction: FRONT, distance: 175 },
  coil: { target: [64, 0, 0], direction: OBLIQUE, distance: 78 },
  coilFar: { target: [420, 0, 0], direction: OBLIQUE, distance: 120 },
  scatter: { target: [120, 34, 0], direction: FRONT, distance: 245 },
  spin6: { target: [0, 0, 0], direction: SIDE_ON, distance: 260 * FRAME_FACTOR },
  spin44: { target: [0, 0, 0], direction: SIDE_ON, distance: 9_000 * FRAME_FACTOR },
} as const satisfies Record<string, CameraPose>;

export function spinFarPose(limit: number): CameraPose {
  return { target: [0, 0, 0], direction: SIDE_ON, distance: limit * FRAME_FACTOR * 1.05 };
}

function ease(edge0: number, edge1: number, local: number, ctx: StoryContext): number {
  const t = smoothstep(edge0, edge1, local);
  return ctx.reducedMotion ? Math.round(t) : t;
}

const RULER_OPACITY = 0.45;
const SCATTER_POINT_SIZE = 1.2;
/** 44 arm guides are dense; keep them quieter than the 6 so the primes lead. */
const GUIDE_44_PEAK = 0.55;
const SCATTER_OPACITY = 0.85;
const QUIET = { coilOpacity: 0, integersOpacity: 0, guides: { six: 0, fortyFour: 0 }, curveOpacity: 0, histogram: { opacity: 0, progress: 0 }, explore: false };

const random: Beat = {
  id: 'random',
  weight: 1,
  state: (local, ctx) => ({
    ...QUIET,
    points: { from: 'line', to: 'line', morph: 1, size: 11, opacity: 1, additive: true },
    coilOpacity: RULER_OPACITY,
    bars: { from: 'flat', to: 'flat', morph: 1, opacity: 0 },
    camera: interpolatePose(POSE.line, POSE.lineDrift, ease(0, 1, local, ctx)),
    captionId: 'random',
  }),
};

const gaps: Beat = {
  id: 'gaps',
  weight: 1.4,
  state: (local, ctx) => ({
    ...QUIET,
    points: { from: 'line', to: 'line', morph: 1, size: 7, opacity: 1, additive: true },
    coilOpacity: RULER_OPACITY,
    bars: { from: 'flat', to: 'skyline', morph: ease(0.05, 0.55, local, ctx), opacity: 1 },
    camera: interpolatePose(POSE.lineDrift, POSE.skyline, ease(0, 0.6, local, ctx)),
    captionId: 'gaps',
  }),
};

const wind: Beat = {
  id: 'wind',
  weight: 1.6,
  state: (local, ctx) => {
    const morph = ease(0.05, 0.7, local, ctx);
    return {
      ...QUIET,
      points: { from: 'line', to: 'helix', morph, size: 6, opacity: 1, additive: true },
      bars: { from: 'skyline', to: 'helix', morph, opacity: 1 },
      coilOpacity: RULER_OPACITY,
      camera: interpolatePose(POSE.skyline, POSE.coil, ease(0.05, 0.75, local, ctx)),
      captionId: 'wind',
    };
  },
};

const champion: Beat = {
  id: 'champion',
  weight: 1.6,
  state: (local, ctx) => {
    const dim = 1 - 0.7 * ease(0, 0.12, local, ctx);
    return {
      ...QUIET,
      points: { from: 'helix', to: 'helix', morph: 1, size: 6, opacity: dim, additive: true },
      bars: { from: 'helix', to: 'helix', morph: 1, opacity: dim },
      coilOpacity: 0.3 * dim,
      histogram: { opacity: ease(0, 0.12, local, ctx), progress: smoothstep(0.1, 0.9, local) },
      camera: interpolatePose(POSE.coil, POSE.coilFar, smoothstep(0, 1, local)),
      captionId: 'champion',
    };
  },
};

const growth: Beat = {
  id: 'growth',
  weight: 1.4,
  state: (local, ctx) => {
    const fade = 0.3 * (1 - ease(0, 0.3, local, ctx));
    return {
      ...QUIET,
      points: { from: 'helix', to: 'scatter', morph: ease(0.1, 0.6, local, ctx), size: 6 - (6 - SCATTER_POINT_SIZE) * ease(0.1, 0.6, local, ctx), opacity: SCATTER_OPACITY, additive: false },
      bars: { from: 'helix', to: 'helix', morph: 1, opacity: fade },
      coilOpacity: fade,
      curveOpacity: ease(0.6, 0.85, local, ctx),
      camera: interpolatePose(POSE.coilFar, POSE.scatter, ease(0.05, 0.6, local, ctx)),
      captionId: 'growth',
    };
  },
};

const SPIN_STAGES = [
  { id: 'spin-6', until: 0.42 },
  { id: 'spin-44', until: 0.72 },
  { id: 'spin-710', until: Infinity },
] as const;

function spinCamera(local: number, ctx: StoryContext): CameraPose {
  if (local < 0.3) return interpolatePose(POSE.scatter, POSE.spin6, ease(0, 0.25, local, ctx));
  if (local < 0.62) return interpolatePose(POSE.spin6, POSE.spin44, ease(0.42, 0.6, local, ctx));
  return interpolatePose(POSE.spin44, spinFarPose(ctx.limit), ease(0.72, 0.92, local, ctx));
}

const spin: Beat = {
  id: 'spin',
  weight: 3.4,
  state: (local, ctx) => {
    const camera = spinCamera(local, ctx);
    const morph = ease(0, 0.25, local, ctx);
    const look = polarPointLook(visibleRadius(camera.distance), ctx);
    return {
      ...QUIET,
      points: { from: 'scatter', to: 'polar', morph, size: SCATTER_POINT_SIZE + (look.size - SCATTER_POINT_SIZE) * morph, opacity: morph < 1 ? SCATTER_OPACITY : look.opacity, additive: morph >= 1 },
      bars: { from: 'helix', to: 'helix', morph: 1, opacity: 0 },
      curveOpacity: 1 - ease(0, 0.08, local, ctx),
      integersOpacity: ease(0.15, 0.3, local, ctx) * (1 - ease(0.42, 0.5, local, ctx)),
      guides: {
        six: ease(0.22, 0.32, local, ctx) * (1 - ease(0.42, 0.5, local, ctx)),
        fortyFour: GUIDE_44_PEAK * ease(0.56, 0.64, local, ctx) * (1 - ease(0.7, 0.78, local, ctx)),
      },
      camera,
      captionId: SPIN_STAGES.find((stage) => local < stage.until)?.id ?? 'spin-710',
    };
  },
};

const explore: Beat = {
  id: 'explore',
  weight: 0.8,
  state: (_local, ctx) => ({
    ...spin.state(1, ctx),
    captionId: 'explore',
    explore: true,
  }),
};

export const BEATS: readonly Beat[] = [random, gaps, wind, champion, growth, spin, explore];
export const BEAT_WEIGHTS: readonly number[] = BEATS.map((beat) => beat.weight);

export function sceneStateAt(position: BeatPosition, ctx: StoryContext): SceneState {
  return BEATS[position.index].state(position.local, ctx);
}
