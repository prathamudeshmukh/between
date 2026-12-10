import { computePrimeStats } from '../math/stats';
import type { SieveRequest, SieveResponse } from './messages';

const MAX_LIMIT = 20_000_000;

self.onmessage = (event: MessageEvent<SieveRequest>) => {
  const { limit } = event.data;
  if (!Number.isInteger(limit) || limit < 2 || limit > MAX_LIMIT) {
    reply({ ok: false, error: `Unsupported sieve limit: ${limit}` });
    return;
  }
  try {
    const started = performance.now();
    const stats = computePrimeStats(limit);
    reply({ ok: true, stats, elapsedMs: performance.now() - started }, [stats.primes.buffer, stats.gaps.buffer]);
  } catch (error) {
    reply({ ok: false, error: error instanceof Error ? error.message : String(error) });
  }
};

function reply(response: SieveResponse, transfer: Transferable[] = []): void {
  (self as unknown as Worker).postMessage(response, transfer);
}
