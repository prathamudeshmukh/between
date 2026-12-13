import { defineConfig } from 'vitest/config';

export default defineConfig({
  worker: { format: 'es' },
  // three.js alone is ~600 kB minified; the whole app is one page, so one chunk is fine.
  build: { chunkSizeWarningLimit: 800 },
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/math/**', 'src/layout/**', 'src/story/**', 'src/device/**', 'src/scene/picking.ts', 'src/scene/layoutCache.ts', 'src/analytics/**'],
      // probe.ts measures real animation frames and posthogClient.ts loads the SDK; the Playwright smoke tests cover both.
      exclude: ['**/*.test.ts', 'src/device/probe.ts', 'src/analytics/posthogClient.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
