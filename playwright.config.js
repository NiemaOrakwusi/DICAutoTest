import { defineConfig, devices } from '@playwright/test';
import { resolveBaseUrl } from './config/environments.js';

const baseURL = resolveBaseUrl();
const headed = process.env.PW_HEADED === 'true';

const reporters = [
  ['list'],
  ['html', { outputFolder: 'reports/html', open: 'never' }],
  ['allure-playwright', { resultsDir: 'allure-results', detail: true }],
  ['./reporters/extentReporter.js', { outputDir: process.env.EXTENT_REPORT_DIR ?? 'custom-report' }],
];

if (process.env.CI) {
  reporters.push(['junit', { outputFile: 'reports/results/junit.xml' }]);
}

const traceMedia = {
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.PW_WORKERS ? Number(process.env.PW_WORKERS) : undefined,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL,
    headless: !headed,
    ...traceMedia,
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    ignoreHTTPSErrors: process.env.RELAX_TLS === '1',
  },
  reporter: reporters,
  outputDir: 'test-results',
  projects: [
    {
      name: 'chromium',
      testIgnore: '**/mobile/**',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'firefox',
      testIgnore: '**/mobile/**',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      testIgnore: '**/mobile/**',
      use: {
        ...devices['Desktop Safari'],
      },
    },
    {
      name: 'mobile-ios',
      testDir: './tests/mobile',
      use: {
        ...devices['iPhone 12'],
      },
    },
  ],
});
