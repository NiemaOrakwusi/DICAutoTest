import { BasePage } from './BasePage.js';

/**
 * Conversation form and collateral within the Contact section.
 */
export class ContactPage extends BasePage {
  constructor(page, logger = null) {
    super(page, logger);
  }

  contactSection() {
    return this.page.locator('#contact');
  }

  conversationPanel() {
    return this.contactSection().locator('form').locator('..');
  }

  formHeading() {
    return this.page.getByRole('heading', { name: /start the conversation/i });
  }

  routeToRecipientSelect() {
    return this.page.locator('select[name="routeToEmail"]');
  }

  quickInquiryGroup() {
    return this.page.getByRole('group', { name: /quick inquiry type/i });
  }

  inquiryForm() {
    return this.page.locator('form').filter({
      has: this.page.locator('input[name="fullName"]'),
    });
  }

  fullNameInput() {
    return this.page.locator('input[name="fullName"]');
  }

  companyInput() {
    return this.page.locator('input[name="companyName"]');
  }

  emailInput() {
    return this.page.locator('input[name="email"]');
  }

  phoneInput() {
    return this.page.locator('input[name="phone"]');
  }

  inquirySelect() {
    return this.page.locator('select[name="inquiryType"]');
  }

  messageInput() {
    return this.page.locator('textarea[name="message"]');
  }

  submitButton() {
    return this.page.getByRole('button', { name: /submit inquiry/i });
  }

  requiredFieldsHint() {
    return this.inquiryForm().getByText(/\*\s*Required fields/i);
  }

  confirmationAnnouncement() {
    return this.page
      .getByRole('status')
      .filter({ hasText: /thank you/i })
      .filter({ hasNot: this.page.locator('#__next-route-announcer__') })
      .first();
  }

  headquartersAddressText() {
    return this.contactSection().getByText(/Atlanta, Georgia\s+30318/i).first();
  }

  async fillValidInquiry(payload) {
    await this.routeToRecipientSelect().selectOption({ value: payload.routeValue ?? 'info@dynamgenix.com' });
    if (payload.fullName) await this.fillField(this.fullNameInput(), payload.fullName);
    if (payload.company) await this.fillField(this.companyInput(), payload.company);
    if (payload.email) await this.fillField(this.emailInput(), payload.email);
    if (payload.phone) await this.fillField(this.phoneInput(), payload.phone);
    if (payload.inquiryTypeLabel) await this.inquirySelect().selectOption({ label: payload.inquiryTypeLabel });
    if (payload.message) await this.fillField(this.messageInput(), payload.message);
  }

  /** Submits inquiry data (used when tests need deterministic clicks vs direct button). */
  async submitInquiry(data) {
    if (data.routeValue) await this.routeToRecipientSelect().selectOption({ value: data.routeValue });
    if (data.fullName) await this.fullNameInput().fill(data.fullName);
    if (data.company) await this.companyInput().fill(data.company);
    if (data.email) await this.emailInput().fill(data.email);
    if (data.phone !== undefined && data.phone !== '') {
      await this.phoneInput().fill(data.phone);
    }
    if (data.inquiryTypeLabel) await this.inquirySelect().selectOption({ label: data.inquiryTypeLabel });
    else if (data.inquiryType) await this.inquirySelect().selectOption({ label: data.inquiryType });
    if (data.message) await this.messageInput().fill(data.message);
    await this.logger?.submission('Submit inquiry (composed)');
    await this.submitButton().click();
  }

  async clickSubmit() {
    await this.logger?.submission('Submit inquiry (button)');
    await this.submitButton().click();
  }
}
