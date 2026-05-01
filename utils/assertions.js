import { expect } from '@playwright/test';

/**
 * Ensures a link points at an expected host or path pattern.
 * @param {import('@playwright/test').Locator} locator
 * @param {RegExp|string} hrefPattern
 */
export async function expectLinkHref(locator, hrefPattern) {
  await expect(locator).toBeVisible();
  await expect(locator).toHaveAttribute('href', hrefPattern);
}
