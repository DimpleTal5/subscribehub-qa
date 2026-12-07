require('dotenv').config();
const { defineConfig, devices } = require('@playwright/test');

const envName = (process.env.ENV || 'dev').toLowerCase();

module.exports = defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./utils/global-setup.js'),
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20_000,
  },
  projects: [
    // 1) Logs in once and saves the browser session to .auth/<env>.json
    { name: 'setup', testMatch: '**/auth.setup.js' },

    // 2) UI + end-to-end tests reuse that saved session (no login per test)
    {
      name: 'ui',
      testMatch: ['**/ui/**/*.spec.js', '**/e2e/**/*.spec.js'],
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        storageState: `.auth/${envName}.json`,
      },
    },

    // 3) API tests need no browser
    { name: 'api', testMatch: '**/api/**/*.spec.js' },
  ],
});
