import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { ContactPage } from '../pages/ContactPage.js';
import { ServicesPage } from '../pages/ServicesPage.js';
import { createLogger } from '../utils/logger.js';

export const test = base.extend({
  logger: async ({}, use, testInfo) => {
    const logger = createLogger(testInfo);
    await logger.testStarted();
    await use(logger);
    await logger.testCompleted();
  },
  homePage: async ({ page, logger }, use) => {
    await use(new HomePage(page, logger));
  },
  contactPage: async ({ page, logger }, use) => {
    await use(new ContactPage(page, logger));
  },
  servicesPage: async ({ page, logger }, use) => {
    await use(new ServicesPage(page, logger));
  },
});

export { expect } from '@playwright/test';
