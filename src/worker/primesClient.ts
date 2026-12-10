import type { PrimeStats } from '../math/stats';
import type { SieveRequest, SieveResponse } from './messages';

export async function loadPrimeStats(limit: number): Promise<PrimeStats> {
  const worker = new Worker(new URL('./primes.worker.ts', import.meta.url), { type: 'module' });
  try {
    return await new Promise<PrimeStats>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<SieveResponse>) =>
        event.data.ok ? resolve(event.data.stats) : reject(new Error(event.data.error));
      worker.onerror = (event) => reject(new Error(event.message || 'The prime sieve worker crashed'));
      worker.postMessage({ limit } satisfies SieveRequest);
    });
  } finally {
    worker.terminate();
  }
}
