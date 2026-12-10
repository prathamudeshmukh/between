import { describe, expect, it } from 'vitest';
import { computePrimeStats } from '../math/stats';
import { CAPTIONS, captionValues, renderCaptions } from './captionText';
import { BEATS } from './sceneState';

const summary = computePrimeStats(1_000_000).summary;

describe('captions', () => {
  it('fills every caption from the computed summary without a raw placeholder', () => {
    const rendered = renderCaptions(captionValues(summary, '10⁶'));
    expect(rendered.every((c) => !/[{}]/.test(c.title + c.body))).toBe(true);
  });

  it('quotes the computed numbers, not hard-coded ones', () => {
    const rendered = renderCaptions(captionValues(summary, '10⁶'));
    const champion = rendered.find((c) => c.id === 'champion');
    expect(champion?.body).toContain(String(summary.sixTakeover));
  });

  it('has a caption for every beat and spin stage', () => {
    const ids = CAPTIONS.map((c) => c.id);
    const expected = BEATS.map((b) => b.id).filter((id) => id !== 'spin');
    expect(ids).toEqual(expect.arrayContaining([...expected, 'spin-6', 'spin-44', 'spin-710']));
  });
});
