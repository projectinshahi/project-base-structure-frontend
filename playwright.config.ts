import { defineConfig } from '@playwright/test';

/**
 * Browser checks. By default they start `npm run dev` (the showcase only exists in development)
 * and reuse a server already running on the port. Point E2E_BASE_URL at another server to skip that.
 * Browsers: `npx playwright install chromium`, or PW_CHANNEL=chrome to use an installed Chrome.
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  // Generous: the dev server compiles and hydrates slowly while every worker is busy.
  expect: { timeout: 20_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list']],
  use: { baseURL, ...(channel ? { channel } : {}), trace: 'retain-on-failure' },
  ...(process.env.E2E_BASE_URL
    ? {}
    : {
        webServer: {
          command: 'npm run dev',
          url: baseURL,
          reuseExistingServer: true,
          timeout: 120_000,
        },
      }),
});
