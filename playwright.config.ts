import { defineConfig, devices } from '@playwright/test';
// Runs against a running site: BASE=http://localhost:4321 npm run test:e2e
// For local runs start the server first (see README → Testing). PW_CHROMIUM can point at an existing Chromium.
const exe = process.env.PW_CHROMIUM;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  retries: 0,
  workers: 2,
  reporter: [['list']],
  use: { baseURL: process.env.BASE || 'http://localhost:4321', trace: 'off', launchOptions: exe ? { executablePath: exe } : {}, userAgent: undefined },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 860 } } },
    { name: 'tablet', use: { ...devices['iPad Mini'], browserName: 'chromium' } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
