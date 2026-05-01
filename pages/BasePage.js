import fs from 'node:fs/promises';
import path from 'node:path';
import { expect } from '@playwright/test';
import { resolveBaseUrl } from '../config/environments.js';

/**
 * Shared interactions for all page objects. Assertions belong in specs.
 */
export class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page, logger = null) {
    this.page = page;
    this.logger = logger;
  }

  /**
   * @param {string} path
   */
  async goto(path = '/') {
    await this.logger?.navigationStart(path);
    try {
      await this.page.goto(path, { waitUntil: 'domcontentloaded' });
      await this.page.waitForLoadState('networkidle').catch(() => {});
      await this.logger?.navigationComplete(path);
    } catch (error) {
      await this.logger?.failure(String(error?.message ?? error));
      throw error;
    }
  }

  async gotoHome() {
    await this.goto('/');
  }

  /**
   * Lands on the marketing home and scrolls the contact band into view.
   */
  async gotoContactSection() {
    await this.goto('/');
    await this.page.locator('#contact').scrollIntoViewIfNeeded();
  }

  /**
   * Generic click using an accessible role + options (name, exact, etc.).
   * @param {import('@playwright/test').Locator} locator
   */
  async clickByRole(role, options) {
    await this.page.getByRole(role, options).click();
  }

  /**
   * @param {import('@playwright/test').Locator} field
   * @param {string} value
   */
  async fillField(field, value) {
    await field.fill(value);
  }

  async capturePage(name) {
    const dir = path.join('test-results', 'screenshots');
    await fs.mkdir(dir, { recursive: true });
    await this.page.screenshot({
      path: path.join(dir, `${name}.png`),
      fullPage: true,
    });
  }

  /**
   * @param {import('@playwright/test').Locator} locator
   * @param {string} label
   */
  async expectVisible(locator, label = 'element') {
    await expect(locator, `${label} should be visible`).toBeVisible();
  }

  getBaseUrl() {
    return resolveBaseUrl();
  }
}
