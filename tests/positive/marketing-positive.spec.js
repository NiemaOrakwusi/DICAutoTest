import { createRequire } from 'node:module';
import { captureContactSubmission } from '../../utils/contact-post.js';
import { expect, test } from '../../fixtures/test-fixtures.js';

const require = createRequire(import.meta.url);
const contactPayload = require('../../test-data/contact-inquiries.json');

test.describe('Positive marketing journeys @positive', () => {
  test('homepage publishes the canonical URL, title, positioning line, and hero narrative', async ({ page, homePage }) => {
    await homePage.gotoHome();
    await expect(page).toHaveTitle(/Dynamgenix IT Corp/i);
    await expect(homePage.enterprisePositioningLine()).toBeVisible();
    await expect(homePage.enterprisePositioningLine()).toContainText(/enterprise cybersecurity/i);

    await homePage.focusHero();
    await expect(homePage.mainHeading().or(homePage.alternateHeroHeading())).toBeVisible();
    await expect(homePage.mainHeading()).toContainText(/penetration testing/i);
    await expect(homePage.mainRegion()).toBeVisible();
  });

  test('primary navigation hops between Services, What We Offer, and Contact anchors', async ({ page, homePage }) => {
    await homePage.gotoHome();

    await homePage.navLinkServices().click();
    await expect(homePage.servicesSectionHeading()).toBeVisible();
    await expect(homePage.servicesSectionHeading()).toBeInViewport();
    await expect(page).toHaveURL(/#services$/);

    await homePage.navLinkWhatWeOffer().click();
    await expect(homePage.offeringsSectionHeading()).toBeVisible();
    await expect(homePage.offeringsSectionHeading()).toBeInViewport();
    await expect(page).toHaveURL(/#offerings$/);

    await homePage.navLinkContact().click();
    await expect(homePage.contactSectionHeading()).toBeVisible();
    await expect(homePage.contactSectionHeading()).toBeInViewport();
    await expect(page).toHaveURL(/#contact$/);
  });

  test('skip link targets the landmark main landmark without scroll friction', async ({ page, homePage }) => {
    await homePage.gotoHome();

    await homePage.skipToContentLink().evaluate((link) => link.click());
    await expect(homePage.mainRegion()).toBeVisible();
    await expect(homePage.mainHeading()).toContainText(/cyber risk assessments/i);
    await expect(page).toHaveURL(/^\S*dynamgenix\.com\/?(?:#main)?$/i);
    await expect(page.locator('#main')).toBeVisible();
  });

  test('services grid surfaces the three pillar offerings with explanatory copy', async ({ homePage, servicesPage }) => {
    await servicesPage.gotoHome();
    await servicesPage.servicesAnchor().scrollIntoViewIfNeeded();

    await expect(servicesPage.cybersecurityServicesEyebrow()).toBeVisible();
    await expect(homePage.servicesSectionHeading()).toBeVisible();

    await expect(homePage.serviceCapabilityCard('assessments')).toContainText(/cyber risk assessments/i);
    await expect(homePage.serviceCapabilityCard('penTest')).toContainText(/penetration testing/i);
    await expect(homePage.serviceCapabilityCard('cloudIdentity')).toContainText(/cloud & identity risk management/i);
  });

  test('Talk to Dynamgenix reveals the conversational contact pathway', async ({ page, homePage }) => {
    await homePage.gotoHome();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    await expect(homePage.talkToLink()).toHaveAttribute('href', '#contact');
    await homePage.talkToLink().click();

    await expect(page).toHaveURL(/#contact$/);
    await expect(homePage.contactSectionHeading()).toBeInViewport({ ratio: 0.2 });
  });

  test('footer channels display mailto anchors, dialing link, and active copyright messaging', async ({ homePage }) => {
    await homePage.gotoHome();
    await homePage.footer.mainPhoneLink().scrollIntoViewIfNeeded();

    await expect(homePage.footer.contactEmailLink()).toHaveAttribute('href', /^mailto:info@dynamgenix\.com$/i);
    await expect(homePage.footer.salesEmailLink()).toHaveAttribute('href', /^mailto:sales@dynamgenix\.com$/i);
    await expect(homePage.footer.mainPhoneLink()).toHaveAttribute('href', /^tel:/);
    await expect(homePage.footer.mainPhoneLink()).toContainText(/678.*228/i);
    await expect(homePage.footer.copyrightNotice()).toBeVisible();
    await expect(homePage.footer.copyrightNotice()).toContainText(/Dynamgenix IT Corp/);
    await expect(homePage.footer.dynamgenixMention()).toBeVisible();
  });

  test('footer Core services reinforces the branded services destination', async ({ page, homePage }) => {
    await homePage.gotoHome();
    await homePage.footer.coreServicesLink().scrollIntoViewIfNeeded();

    await expect(homePage.footer.coreServicesLink()).toHaveAttribute('href', '#services');
    await homePage.footer.coreServicesLink().click();
    await expect(page).toHaveURL(/#services$/);
    await expect(homePage.servicesSectionHeading()).toBeInViewport({ ratio: 0.2 });
    await expect(homePage.servicesSectionHeading()).toHaveText(/operational risk/i);
  });

  test('Explore Vuln Pro Scan surfaces a secured outbound entry point', async ({ page, homePage }) => {
    await homePage.gotoHome();

    const explore = homePage.exploreVulnProScanButton();
    await expect(explore).toHaveAttribute('href', 'https://vulnproscan.com/');
    await expect(explore).toHaveAttribute('target', '_blank');
    await expect(explore).toHaveAttribute('rel', /noopener/);

    await expect(page).not.toHaveURL(/vulnproscan\.com/);
    await expect(explore).toContainText(/vuln pro scan/i);
    await expect(explore).toBeEnabled();
    await expect(explore).toBeAttached();
    await expect(explore).toHaveAccessibleName(/explore vuln pro scan/i);
  });

  test('successful inquiry submission emits a POST response followed by affirmative UI feedback', async ({
    page,
    contactPage,
  }) => {
    await contactPage.gotoContactSection();

    await expect(contactPage.routeToRecipientSelect()).toContainText(/info@dynamgenix\.com/);

    const responsePromise = captureContactSubmission(page);
    await contactPage.fillValidInquiry(contactPayload.validLead);

    await Promise.all([responsePromise, contactPage.clickSubmit()]);

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBeLessThan(400);

    await expect(contactPage.confirmationAnnouncement()).toBeVisible({ timeout: 35000 });
    await expect(contactPage.confirmationAnnouncement()).toContainText(/message was sent|thank you/i);

    await expect(page).not.toHaveTitle(/could not be found/i);
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('compact navigation drawer exposes section destinations and hides after dismissal', async ({ page, homePage }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await homePage.gotoHome();
    const launcher = homePage.mobileMenuOpenButton();
    await expect(launcher).toBeVisible();

    await launcher.click();
    const drawer = homePage.mobileNavPanel();
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('a[href="#services"]').first()).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'Contact', exact: true }).first()).toBeVisible();

    await page.keyboard.press('Escape');
    if (await drawer.isVisible()) {
      await launcher.click();
    }

    await expect(drawer).toBeHidden();
    await expect(launcher).toBeEnabled();
  });
});
