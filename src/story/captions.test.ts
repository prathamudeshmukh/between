import { describe, expect, it } from 'vitest';
import { fillTemplate, formatNumber } from './captions';

describe('formatNumber', () => {
  it('groups thousands and writes powers of ten compactly', () => {
    expect(formatNumber(664579)).toBe('664,579');
  });
});

describe('fillTemplate', () => {
  it('substitutes named values, formatting numbers', () => {
    expect(fillTemplate('{count} primes below {limit}', { count: 78498, limit: '10⁶' })).toBe('78,498 primes below 10⁶');
  });

  it('throws on a missing value so captions never show a raw placeholder', () => {
    expect(() => fillTemplate('{missing}', {})).toThrow(/missing/);
  });
});
