export function totient(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`totient needs a positive integer, got ${n}`);
  let result = n;
  let rest = n;
  for (let factor = 2; factor * factor <= rest; factor++) {
    if (rest % factor !== 0) continue;
    while (rest % factor === 0) rest /= factor;
    result -= result / factor;
  }
  return rest > 1 ? result - result / rest : result;
}

/** How many residue classes mod m contain a prime larger than m. */
export function occupiedResidues(primes: Uint32Array, m: number): number {
  const seen = new Set<number>();
  for (const p of primes) if (p > m) seen.add(p % m);
  return seen.size;
}
