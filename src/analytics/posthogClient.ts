import type { AnalyticsConfig } from './config';
import type { AnalyticsEvent, Emit } from './events';

/**
 * Cookieless: `memory` persistence keeps the anonymous id for this page load only, so nothing is
 * written to cookies or storage and no consent banner is needed. Autocapture and replay stay off;
 * the story chapters and explore controls are the only things worth measuring.
 */
const POSTHOG_OPTIONS = {
  persistence: 'memory',
  autocapture: false,
  capture_pageview: true,
  capture_pageleave: true,
  disable_session_recording: true,
  disable_surveys: true,
  person_profiles: 'identified_only',
} as const;

const APP_NAME = 'between';

/**
 * Returns an emitter at once and loads the SDK in the background. Events sent before it arrives
 * are queued; if it never arrives (blocked by an extension, offline) they are dropped, because
 * analytics must never break the explainer.
 */
export function createPosthogEmit(config: AnalyticsConfig | null, tier: string): Emit {
  if (config === null) return () => {};
  const queued: AnalyticsEvent[] = [];
  let send: Emit = (event) => queued.push(event);
  import('posthog-js')
    .then(({ default: posthog }) => {
      posthog.init(config.key, { ...POSTHOG_OPTIONS, api_host: config.host });
      posthog.register({ app: APP_NAME, tier });
      send = (event) => posthog.capture(event.name, { ...event.properties });
      queued.splice(0).forEach(send);
    })
    .catch((error: unknown) => console.warn('Between analytics unavailable', error));
  return (event) => send(event);
}
