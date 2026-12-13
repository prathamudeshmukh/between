import { describe, expect, it } from 'vitest';
import { DEFAULT_POSTHOG_HOST, readAnalyticsConfig } from './config';

const KEY = 'phc_exampleProjectKey123';

describe('readAnalyticsConfig', () => {
  it('uses the project key and the default host', () => {
    expect(readAnalyticsConfig({ VITE_POSTHOG_KEY: KEY })).toEqual({ key: KEY, host: DEFAULT_POSTHOG_HOST });
  });

  it('honours a custom host', () => {
    const config = readAnalyticsConfig({ VITE_POSTHOG_KEY: KEY, VITE_POSTHOG_HOST: 'https://eu.i.posthog.com' });

    expect(config?.host).toBe('https://eu.i.posthog.com');
  });

  it('turns analytics off when the key is missing or is not a public project key', () => {
    expect(readAnalyticsConfig({})).toBeNull();
    expect(readAnalyticsConfig({ VITE_POSTHOG_KEY: '  ' })).toBeNull();
    expect(readAnalyticsConfig({ VITE_POSTHOG_KEY: 'phx_personalSecretKey' })).toBeNull();
  });
});
