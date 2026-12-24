import { defineConfig } from '@playwright/test';

const origin = new URL(process.env.FINANCEMORTGAGE_TEST_ORIGIN || 'https://finance-mortage-calculator.vercel.app');
if (origin.protocol !== 'https:' || origin.username || origin.password || origin.href !== origin.origin + '/') {
  throw new Error('Usa el origen HTTPS sin credenciales, parámetros ni ruta.');
}

export default defineConfig({
  testDir: './checks',
  workers: 1,
  retries: 0,
  use: {
    baseURL: origin.origin,
    channel: process.env.PLAYWRIGHT_CHROME === '1' ? 'chrome' : undefined,
    trace: 'off', screenshot: 'off', video: 'off'
  }
});
