export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com';

/** Only public project keys belong in a browser bundle; personal keys (phx_) must never ship. */
const PUBLIC_KEY_PATTERN = /^phc_[A-Za-z0-9]+$/;

export interface AnalyticsConfig {
  readonly key: string;
  readonly host: string;
}

export interface AnalyticsEnv {
  readonly VITE_POSTHOG_KEY?: string;
  readonly VITE_POSTHOG_HOST?: string;
}

export function readAnalyticsConfig(env: AnalyticsEnv): AnalyticsConfig | null {
  const key = env.VITE_POSTHOG_KEY?.trim() ?? '';
  if (!PUBLIC_KEY_PATTERN.test(key)) return null;
  return { key, host: env.VITE_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST };
}
