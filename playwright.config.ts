import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  use: { baseURL: 'http://localhost:4317', ...devices['Desktop Chrome'], launchOptions: { args: ['--use-angle=metal', '--enable-gpu'] } },
  webServer: { command: 'npx vite --port 4317 --strictPort', port: 4317, reuseExistingServer: true },
});
