import { describe, expect, it } from 'vitest';
import { DEFAULT_EXPLORE } from '../ui/explorePanel';
import { exploreChangeEvents } from './exploreChanges';
import { EVENTS } from './events';

describe('exploreChangeEvents', () => {
  it('describes the control the reader changed', () => {
    const next = { ...DEFAULT_EXPLORE, view: 'helix' as const };

    const events = exploreChangeEvents(next, DEFAULT_EXPLORE);

    expect(events).toEqual([{ name: EVENTS.exploreControlUsed, properties: { setting: 'view', value: 'helix' } }]);
  });

  it('reports nothing when the panel is reset rather than changed by the reader', () => {
    expect(exploreChangeEvents(DEFAULT_EXPLORE, null)).toEqual([]);
  });

  it('reports nothing when the settings are unchanged', () => {
    expect(exploreChangeEvents(DEFAULT_EXPLORE, DEFAULT_EXPLORE)).toEqual([]);
  });
});
