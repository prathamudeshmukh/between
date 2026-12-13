export const EVENTS = {
  chapterReached: 'chapter_reached',
  exploreControlUsed: 'explore_control_used',
  startFailed: 'start_failed',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export interface AnalyticsEvent {
  readonly name: EventName;
  readonly properties: Readonly<Record<string, string | number>>;
}

export type Emit = (event: AnalyticsEvent) => void;
