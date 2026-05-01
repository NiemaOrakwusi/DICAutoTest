import { createRequire } from 'node:module';
import { expectLinkHref } from '../../utils/assertions.js';
import { expect, test } from '../../fixtures/test-fixtures.js';

const require = createRequire(import.meta.url);
const contactData = require('../../test-data/contact-inquiries.json');
const linkPatterns = require('../../test-data/external-links.json');

test.describe('Regression | content depth @regression', () => {
  test('shows core cybersecurity service pillars', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.servicesSectionHeading()).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /^cyber risk assessments$/i }),
    ).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /^penetration testing services$/i }),
    ).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /^cloud & identity risk management$/i }),
    ).toBeVisible();
  });

  test('exposes differentiated capability modules', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.capabilitiesHeading()).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /simulated cyber-attacks/i }),
    ).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /^cloud risk management$/i }),
    ).toBeVisible();
    await expect(
      homePage.page.getByRole('heading', { name: /identity risk planning/i }),
    ).toBeVisible();
  });

  test('highlights the Vuln Pro Scan storyline with outbound CTAs', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.vulnScanSectionHeading()).toBeVisible();
    await expectLinkHref(homePage.tryDemoLink(), new RegExp(linkPatterns.trialCtaHrefPattern, 'i'));
    await expectLinkHref(
      homePage.openVulnProScanLink(),
      new RegExp(linkPatterns.productHrefPattern, 'i'),
    );
  });

  test('keeps qualitative proof points reachable on the homepage', async ({ homePage }) => {
    await homePage.goto('/');
    await expect(homePage.whySectionHeading()).toBeVisible();
    await expect(
      homePage.page.getByText(/engineering-minded delivery/i).first(),
    ).toBeVisible();
  });
});

test.describe('Regression | contact experience @regression', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto('/');
  });

  test('shows the conversational contact form scaffolding', async ({ contactPage }) => {
    await expect(contactPage.formHeading()).toBeVisible();
    await expect(contactPage.fullNameInput()).toBeVisible();
    await expect(contactPage.companyInput()).toBeVisible();
    await expect(contactPage.emailInput()).toBeVisible();
    await expect(contactPage.inquirySelect()).toBeVisible();
    await expect(contactPage.messageInput()).toBeVisible();
    await expect(contactPage.submitButton()).toBeVisible();
    for (const label of contactData.inquiryOptions) {
      await expect(
        contactPage.inquirySelect().locator('option', { hasText: label }),
      ).toHaveCount(1);
    }
  });

  test('blocks submission while required fields are empty', async ({ contactPage }) => {
    await contactPage.clickSubmit();
    const message = await contactPage.fullNameInput().evaluate((el) => el.validationMessage);
    expect(message?.length ?? 0).toBeGreaterThan(0);
  });

  test('allows operators to compose a complete inquiry without client errors', async ({
    contactPage,
  }) => {
    const payload = contactData.validLead;
    await contactPage.fullNameInput().fill(payload.fullName);
    await contactPage.companyInput().fill(payload.company);
    await contactPage.emailInput().fill(payload.email);
    if (payload.phone) {
      await contactPage.phoneInput().fill(payload.phone);
    }
    const inquiryLabel = payload.inquiryTypeLabel ?? payload.inquiryType;
    if (inquiryLabel) await contactPage.inquirySelect().selectOption({ label: inquiryLabel });
    await contactPage.messageInput().fill(payload.message);

    await expect(contactPage.submitButton()).toBeEnabled();
  });
});

test.describe('Regression | cross-navigation @regression', () => {
  test('Vuln Pro Scan CTAs include verifiable external destinations', async ({ homePage }) => {
    await homePage.goto('/');
    const vulnLinks = homePage.page.getByRole('link', { name: /vuln/i });
    const count = await vulnLinks.count();
    expect(count).toBeGreaterThan(0);

    let externalTargets = 0;
    for (let i = 0; i < count; i += 1) {
      const link = vulnLinks.nth(i);
      const href = await link.getAttribute('href');
      if (!href || href.startsWith('#')) {
        continue;
      }
      await expect(link).toHaveAttribute('href', /^https?:\/\//);
      externalTargets += 1;
    }

    expect(
      externalTargets,
      'At least one Vuln-related link should leave the marketing domain for product validation',
    ).toBeGreaterThan(0);
  });
});
