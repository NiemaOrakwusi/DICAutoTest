import { expect, test } from '../../fixtures/test-fixtures.js';

test.describe('Mobile | responsive navigation @mobile', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto('/');
  });

  test('keeps core service messaging visible after scrolling', async ({ homePage }) => {
    await homePage.servicesSectionHeading().scrollIntoViewIfNeeded();
    await expect(homePage.servicesSectionHeading()).toBeVisible();
    await homePage.vulnScanSectionHeading().scrollIntoViewIfNeeded();
    await expect(homePage.vulnScanSectionHeading()).toBeVisible();
  });

  test('exposes navigation entry points for speaking with Dynamgenix', async ({ homePage }) => {
    const toggle = homePage.header.menuToggle();
    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click();
      await expect(homePage.header.talkToUs()).toBeVisible();
      return;
    }
    await expect(homePage.talkToLink()).toBeVisible();
  });

  test('retains the contact form within the mobile reading flow', async ({ contactPage }) => {
    await contactPage.formHeading().scrollIntoViewIfNeeded();
    await expect(contactPage.formHeading()).toBeVisible();
    await expect(contactPage.submitButton()).toBeVisible();
  });
});
