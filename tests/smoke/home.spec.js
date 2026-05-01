import { expect, test } from '../../fixtures/test-fixtures.js';

test.describe('Smoke | marketing homepage @smoke', () => {
  test('loads successfully with Dynamgenix branding', async ({ page, logger }) => {
    await logger.navigationStart('/');
    await page.goto('/');
    await page.waitForLoadState('networkidle').catch(() => {});
    await logger.navigationComplete('/');
    await expect(page).toHaveTitle(/dynamgenix/i);
  });

  test('surfaces hero copy and cybersecurity positioning', async ({ homePage }) => {
    await homePage.goto('/');
    await homePage.focusHero();
    const headline = homePage.mainHeading().or(homePage.alternateHeroHeading());
    await homePage.expectVisible(headline, 'Primary hero headline');
    await expect(homePage.page.getByText(/prioritize exposure/i).first()).toBeVisible();
  });

  test('navigation CTAs expose primary outbound destinations', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.talkToLink()).toBeVisible();
    await expect(homePage.tryDemoLink()).toBeVisible();
  });

  test('header renders brand anchors or primary navigation cues', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.header.brandLink()).toBeVisible();
    await expect(homePage.header.talkToUs()).toBeVisible();
  });

  test('footer surfaces mailto anchors for Dynamgenix contact channels', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.footer.contactEmailLink()).toHaveAttribute(
      'href',
      /^mailto:info@dynamgenix\.com$/i,
    );
    await expect(homePage.footer.salesEmailLink()).toHaveAttribute(
      'href',
      /^mailto:sales@dynamgenix\.com$/i,
    );
    await expect(homePage.footer.dynamgenixMention()).toBeVisible();
  });
});
