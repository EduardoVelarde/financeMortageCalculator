import { defineConfig, devices } from '@playwright/test';

const production = process.env.PLAYWRIGHT_PRODUCTION === '1';
const checkoutEnabled = process.env.PLAYWRIGHT_CHECKOUT === '1';
const origin = 'http://127.0.0.1:3100';
const productHub = 'http://127.0.0.1:3199';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: origin,
    trace: 'off',
    channel: process.env.PLAYWRIGHT_CHROME === '1' ? 'chrome' : undefined
  },
  webServer: [
    { command: 'node tests/oidc-fixture.mjs', url: `${productHub}/health` },
    {
      command: `npm run ${production ? 'start' : 'dev'} -- --hostname 127.0.0.1 --port 3100`,
      url: origin,
      timeout: 120_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
      env: {
        PRODUCTHUB_URL: productHub,
        PRODUCTHUB_ISSUER: `${productHub}/auth/v1`,
        PRODUCTHUB_PRODUCT: 'finance-mortgage',
        PRODUCTHUB_CLIENT_ID: 'finance-test',
        PRODUCTHUB_CLIENT_SECRET: 'finance-test-secret',
        PRODUCTHUB_CALLBACK_URL: `${origin}/auth/callback`,
        PRODUCTHUB_SESSION_KEY: Buffer.alloc(32, 5).toString('base64url'),
        FINANCEMORTGAGE_CHECKOUT_ENABLED: String(checkoutEnabled),
        FINANCEMORTGAGE_MAINTENANCE: 'false',
        NEXT_TELEMETRY_DISABLED: '1'
      }
    }
  ]
});
