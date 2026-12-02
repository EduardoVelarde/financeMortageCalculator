import { defineConfig, devices } from '@playwright/test';

const gumroad = process.env.PLAYWRIGHT_GUMROAD_MODE ?? 'missing';
const production = process.env.PLAYWRIGHT_PRODUCTION === '1';
const checkoutModes = {
  missing: { url: '', port: 3100 },
  invalid: { url: 'https://gumroad.com.example.test/l/financemortgage', port: 3101 },
  valid: { url: 'https://financemortgage.gumroad.com/l/financemortgage', port: 3102 }
};
if (gumroad !== 'missing' && gumroad !== 'invalid' && gumroad !== 'valid') {
  throw new Error('PLAYWRIGHT_GUMROAD_MODE debe ser missing, invalid o valid.');
}
const checkout = checkoutModes[gumroad];
const port = checkout.port + (production ? 3 : 0);
const preview = process.env.VERCEL_ENV === 'preview';

export default defineConfig({
  testDir: './tests',
  testMatch: gumroad === 'missing' ? '**/*.spec.ts' : '**/purchase.spec.ts',
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
    channel: process.env.PLAYWRIGHT_CHROME === '1' ? 'chrome' : undefined,
    ...devices['Desktop Chrome']
  },
  webServer: {
    command: `npm run ${production ? 'start' : 'dev'} -- --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    env: {
      NEXT_PUBLIC_GUMROAD_PRODUCT_URL: checkout.url,
      VERCEL_ENV: preview ? 'preview' : 'production',
      NEXT_TELEMETRY_DISABLED: '1'
    }
  }
});
