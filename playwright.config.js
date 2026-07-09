// @ts-check
import { defineConfig, devices } from '@playwright/test';

module.exports = defineConfig({ testDir: './tests', timeout: 120000, expect: { timeout: 15000 }, fullyParallel: false,

workers: 1, retries: 0, reporter: [['html'], ['list']], use: { headless: false, viewport: { width: 1366, height: 768 }, screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'retain-on-failure' },
  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

  ],

 });

