import { defineConfig, devices } from '@playwright/test';

/**
 * The tests run against `dist/`, exactly the files that will be published. Build first:
 *
 *   npm run build
 *   npm test
 *
 * SITE_URL=https://… runs them against a published site instead (tests/live.spec.ts is
 * made for that). ALL_BROWSERS=1 repeats the interaction tests in Firefox and WebKit.
 */
const live = process.env['SITE_URL'];
const port = Number(process.env['TEST_PORT'] ?? 4322);

const interaction = /(language|navigation|theme|live)\.spec\.ts/;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  workers: '100%',
  reporter: process.env['CI'] ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: live ?? `http://127.0.0.1:${port}`,
    trace: process.env['CI'] ? 'on-first-retry' : 'off',
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    ...(process.env['ALL_BROWSERS']
      ? [
          { name: 'firefox', use: devices['Desktop Firefox'], testMatch: interaction },
          { name: 'webkit', use: devices['Desktop Safari'], testMatch: interaction },
        ]
      : []),
  ],
  ...(live
    ? {}
    : {
        webServer: {
          command: 'node scripts/serve.ts',
          port,
          env: { PORT: String(port) },
          reuseExistingServer: false,
        },
      }),
});
