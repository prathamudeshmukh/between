import type { ExploreSettings } from '../ui/explorePanel';
import { EVENTS, type AnalyticsEvent } from './events';

/** A null `previous` means the panel was reset by the story, not changed by the reader. */
export function exploreChangeEvents(next: ExploreSettings, previous: ExploreSettings | null): readonly AnalyticsEvent[] {
  if (previous === null) return [];
  const settings = Object.keys(next) as (keyof ExploreSettings)[];
  return settings
    .filter((setting) => next[setting] !== previous[setting])
    .map((setting) => ({ name: EVENTS.exploreControlUsed, properties: { setting, value: next[setting] } }));
}
