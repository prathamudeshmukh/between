/** All primes ≤ limit, via the sieve of Eratosthenes. */
export function sievePrimes(limit: number): Uint32Array {
  if (!Number.isInteger(limit) || limit < 2) {
    throw new RangeError(`Sieve limit must be an integer ≥ 2, got ${limit}`);
  }
  const composite = new Uint8Array(limit + 1);
  for (let n = 2; n * n <= limit; n++) {
    if (composite[n]) continue;
    for (let multiple = n * n; multiple <= limit; multiple += n) composite[multiple] = 1;
  }
  return collectPrimes(composite, limit);
}

function collectPrimes(composite: Uint8Array, limit: number): Uint32Array {
  let count = 0;
  for (let n = 2; n <= limit; n++) if (!composite[n]) count++;
  const primes = new Uint32Array(count);
  let next = 0;
  for (let n = 2; n <= limit; n++) if (!composite[n]) primes[next++] = n;
  return primes;
}
