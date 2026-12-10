import type { PrimeStats } from '../math/stats';

export interface SieveRequest {
  readonly limit: number;
}

export type SieveResponse =
  | { readonly ok: true; readonly stats: PrimeStats; readonly elapsedMs: number }
  | { readonly ok: false; readonly error: string };
