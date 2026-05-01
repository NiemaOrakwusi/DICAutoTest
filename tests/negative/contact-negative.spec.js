import { captureContactSubmission } from '../../utils/contact-post.js';
import { expect, test } from '../../fixtures/test-fixtures.js';

test.describe('Negative marketing validation journeys', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.gotoContactSection();
  });

  test('submission with empty required fields exposes native validation prompts @negative', async ({
    page,
    contactPage,
    logger,
  }) => {
    let routedContactPost = false;
    page.on('request', (request) => {
      if (request.method() !== 'POST') return;
      const payload = request.postData() ?? '';
      if (payload.includes('fullName') && payload.includes('inquiry')) {
        routedContactPost = true;
      }
    });

    await expect(contactPage.submitButton()).toBeEnabled();

    await contactPage.clickSubmit();

    const nameViolation = await contactPage.fullNameInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));
    await expect(contactPage.fullNameInput()).toHaveValue('');
    expect(nameViolation.invalid).toBeTruthy();
    expect(nameViolation.messageLength).toBeGreaterThan(0);

    const messageViolation = await contactPage.messageInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));
    expect(messageViolation.invalid).toBeTruthy();
    expect(messageViolation.messageLength).toBeGreaterThan(0);
    expect(routedContactPost).toBe(false);
    await logger.validation('native validation prevented empty inquiry POST');
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('malformed email string is flagged before the inquiry travels @negative', async ({ contactPage }) => {
    await contactPage.fillField(contactPage.fullNameInput(), 'Riley Calder');
    await contactPage.fillField(contactPage.companyInput(), 'Calder Labs');
    await contactPage.emailInput().fill('not-even-close-to-email@@@');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'info@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'Sales' });
    await contactPage.messageInput().fill('We need onboarding support next quarter.');

    await contactPage.clickSubmit();

    const emailState = await contactPage.emailInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    await expect(contactPage.emailInput()).toHaveValue('not-even-close-to-email@@@');
    expect(emailState.invalid).toBeTruthy();
    expect(emailState.messageLength).toBeGreaterThan(0);
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('email field rejects values missing the mandatory @ delimiter @negative', async ({ contactPage }) => {
    await contactPage.fillField(contactPage.fullNameInput(), 'Sasha Ortiz');
    await contactPage.fillField(contactPage.companyInput(), 'Ortiz Freight');
    await contactPage.emailInput().fill('sasha-email-without-at-symbol');
    await contactPage.phoneInput().fill('+1 (678) 555-0199');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'sales@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'General Information' });
    await contactPage.messageInput().fill('Need SOC scoping checklist.');

    await contactPage.clickSubmit();

    const emailState = await contactPage.emailInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
      value: el.value,
    }));

    await expect(contactPage.emailInput()).toHaveValue('sasha-email-without-at-symbol');
    expect(emailState.invalid).toBeTruthy();
    expect(emailState.messageLength).toBeGreaterThan(0);
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('missing message body keeps inquiry from sending @negative', async ({ page, contactPage }) => {
    let contactEnvelopePosted = false;
    page.on('request', (request) => {
      if (request.method() !== 'POST') return;
      const payload = request.postData() ?? '';
      if (payload.includes('fullName') && payload.includes('inquiry')) {
        contactEnvelopePosted = true;
      }
    });

    await contactPage.fillField(contactPage.fullNameInput(), 'Noah Briggs');
    await contactPage.fillField(contactPage.companyInput(), 'Briggs Rail');
    await contactPage.emailInput().fill('noah.briggs-valid@rail.test');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'info@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'Cyber Risk Assessment' });
    await expect(contactPage.messageInput()).toHaveValue('');

    await contactPage.clickSubmit();

    const textareaState = await contactPage.messageInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    expect(textareaState.invalid).toBeTruthy();
    expect(textareaState.messageLength).toBeGreaterThan(0);
    await expect(contactPage.fullNameInput()).toHaveValue('Noah Briggs');
    await expect(contactPage.companyInput()).toHaveValue('Briggs Rail');
    await expect(contactPage.emailInput()).toHaveValue('noah.briggs-valid@rail.test');
    await expect(contactPage.messageInput()).toHaveValue('');
    expect(contactEnvelopePosted).toBe(false);

    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('omit company name triggers browser validation independently @negative', async ({ contactPage }) => {
    await contactPage.fillField(contactPage.fullNameInput(), 'Keira Bloom');
    await expect(contactPage.companyInput()).toHaveValue('');
    await contactPage.emailInput().fill('keira.bloom+neg@corp.test');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'sales@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'Penetration Testing' });
    await contactPage.messageInput().fill('Requesting red team tabletop prep.');

    await contactPage.clickSubmit();

    const violation = await contactPage.companyInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    expect(violation.invalid).toBeTruthy();
    expect(violation.messageLength).toBeGreaterThan(0);
    await expect(contactPage.companyInput()).toHaveValue('');
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('repeated blank submissions persistently block travel @negative', async ({ contactPage }) => {
    await contactPage.clickSubmit();

    const firstMessage = await contactPage.fullNameInput().evaluate((el) => el.validationMessage);
    expect(firstMessage?.length ?? 0).toBeGreaterThan(0);

    await contactPage.clickSubmit();

    const secondPass = await contactPage.fullNameInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    await expect(contactPage.submitButton()).toBeEnabled();
    expect(secondPass.invalid).toBeTruthy();
    expect(secondPass.messageLength).toBeGreaterThan(0);
    await expect(contactPage.requiredFieldsHint()).toBeVisible();
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('unknown routes render the Next.js graceful 404 scaffold @negative', async ({ page }) => {
    await page.goto('/this-route-does-not-exist-928374');

    await expect(page).toHaveURL(/this-route-does-not-exist-928374/);

    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toContainText(/This page could not be found/i);
    await expect(page).toHaveTitle(/404:|could not be found/i);
    await expect(page.locator('body')).toContainText(/404/i);
  });

  test('unsupported markup-heavy name persists locally without bypassing validators @negative', async ({ contactPage }) => {
    const payload = `<img alt="oops" /><script>ignored</script>`;
    await contactPage.fillField(contactPage.fullNameInput(), payload);
    await contactPage.fillField(contactPage.companyInput(), 'Riverstone Legal');
    await contactPage.emailInput().fill('not-an-email-syntax');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'info@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'Other' });

    await contactPage.clickSubmit();

    const emailState = await contactPage.emailInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    await expect(contactPage.fullNameInput()).toHaveValue(payload);
    expect(emailState.invalid).toBeTruthy();
    expect(emailState.messageLength).toBeGreaterThan(0);

    await expect(
      contactPage.page.locator('[role="alert"]:not(#__next-route-announcer__)'),
    ).toHaveCount(0);
    await expect(contactPage.formHeading()).toBeVisible();
    await expect(contactPage.submitButton()).toBeVisible();
    await expect(contactPage.submitButton()).toBeEnabled();
  });

  test('mailbox values that impersonate javascript schemes trigger browser safeguards @negative', async ({ contactPage }) => {
    await contactPage.fullNameInput().fill('Alex Hart');
    await contactPage.companyInput().fill('Hart Legal');
    await contactPage.emailInput().fill('javascript:alert@example.test');
    await contactPage.routeToRecipientSelect().selectOption({ value: 'info@dynamgenix.com' });
    await contactPage.inquirySelect().selectOption({ label: 'Other' });
    await contactPage.messageInput().fill('Need guidance coordinating tabletop rehearsals.');

    await contactPage.clickSubmit();

    const emailState = await contactPage.emailInput().evaluate((el) => ({
      invalid: !el.validity.valid,
      messageLength: el.validationMessage.length,
    }));

    await expect(contactPage.emailInput()).toHaveValue(/javascript/i);
    expect(emailState.invalid).toBeTruthy();
    expect(emailState.messageLength).toBeGreaterThan(0);
    await expect(contactPage.formHeading()).toBeVisible();
  });

  test('oversized message bodies remain capturable server-side yet keep the SPA stable @negative', async ({
    page,
    contactPage,
  }) => {
    const hugeMessage = `${'U'.repeat(14_900)} sentinel`;
    await contactPage.routeToRecipientSelect().selectOption({ value: 'info@dynamgenix.com' });
    await contactPage.fullNameInput().fill('Maxine Porter');
    await contactPage.companyInput().fill('Porter Signals');
    await contactPage.emailInput().fill('maxine.porter+stress@signals.test');
    await contactPage.inquirySelect().selectOption({ label: 'Vuln Pro Scan' });
    await contactPage.messageInput().fill(hugeMessage);

    await expect(contactPage.submitButton()).toBeEnabled();

    const responsePromise = captureContactSubmission(page).catch(() => null);
    await Promise.all([responsePromise, contactPage.clickSubmit()]);

    const response = await responsePromise;

    if (!response) {
      await expect(contactPage.fullNameInput()).toHaveValue('Maxine Porter');
      await expect(contactPage.companyInput()).toHaveValue('Porter Signals');
      expect((await contactPage.messageInput().inputValue()).length).toBeGreaterThanOrEqual(14_890);
      expect((await contactPage.messageInput().inputValue()).endsWith(' sentinel')).toBeTruthy();
      await expect(contactPage.formHeading()).toBeVisible();
    } else if (response.ok()) {
      expect(response.status()).toBeLessThan(400);
      await expect(contactPage.confirmationAnnouncement()).toBeVisible({ timeout: 35000 });
      await expect(contactPage.fullNameInput()).toHaveValue('');
      await expect(contactPage.companyInput()).toHaveValue('');
      await expect(contactPage.messageInput()).toHaveValue('');
    } else {
      expect(response.status()).toBeGreaterThanOrEqual(400);
      await expect(contactPage.fullNameInput()).toHaveValue('Maxine Porter');
      await expect(contactPage.companyInput()).toHaveValue('Porter Signals');
      expect((await contactPage.messageInput().inputValue()).length).toBeGreaterThanOrEqual(14_890);
    }

    await expect(contactPage.contactSection()).toBeVisible();
    await expect(page).not.toHaveTitle(/^404:/);
    await expect(contactPage.formHeading()).toBeVisible();
  });
});
