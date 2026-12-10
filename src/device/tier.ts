export type TierName = 'full' | 'reduced';

export interface DeviceTier {
  readonly name: TierName;
  readonly limit: number;
  readonly limitLabel: string;
  readonly bloom: boolean;
  readonly dprCap: number;
  readonly maxBars: number;
}

export const FULL_TIER: DeviceTier = { name: 'full', limit: 10_000_000, limitLabel: '10⁷', bloom: true, dprCap: 2, maxBars: 20_000 };
export const REDUCED_TIER: DeviceTier = { name: 'reduced', limit: 1_000_000, limitLabel: '10⁶', bloom: false, dprCap: 1.5, maxBars: 6_000 };

const SMALL_SCREEN_PX = 900;
const SLOW_FRAME_MS = 25;

export interface DeviceSignals {
  readonly screenWidth: number;
  readonly coarsePointer: boolean;
  /** Median frame time measured during a short render probe. */
  readonly probeFrameMs: number;
  readonly forced: TierName | null;
}

export function chooseTier(signals: DeviceSignals): DeviceTier {
  if (signals.forced) return signals.forced === 'full' ? FULL_TIER : REDUCED_TIER;
  const smallTouch = signals.coarsePointer && signals.screenWidth < SMALL_SCREEN_PX;
  return smallTouch || signals.probeFrameMs > SLOW_FRAME_MS ? REDUCED_TIER : FULL_TIER;
}

/** `?tier=full` or `?tier=reduced` overrides detection; anything else is ignored. */
export function forcedTier(search: string): TierName | null {
  const value = new URLSearchParams(search).get('tier');
  return value === 'full' || value === 'reduced' ? value : null;
}
