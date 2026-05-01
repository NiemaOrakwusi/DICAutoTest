/**
 * Footer region with legal, contact, and secondary navigation.
 */
export class Footer {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.root = page.locator('footer').first();
  }

  contactEmailLink() {
    return this.root.getByRole('link', { name: /info@dynamgenix\.com/i }).first();
  }

  salesEmailLink() {
    return this.root.getByRole('link', { name: /sales@dynamgenix\.com/i }).first();
  }

  vulnProScanFooterLink() {
    return this.root.getByRole('link', { name: /visit vulnproscan/i });
  }

  dynamgenixMention() {
    return this.root.getByText(/dynamgenix it corp/i).first();
  }

  coreServicesLink() {
    return this.root.getByRole('link', { name: /core services/i });
  }

  mainPhoneLink() {
    return this.root.getByRole('link', { name: /\(\s*678\s*\)\s*228-1054/ });
  }

  talkToSalesLink() {
    return this.root.getByRole('link', { name: /talk to sales/i });
  }

  copyrightNotice() {
    return this.root.getByText(/©\s*\d{4}\s*Dynamgenix IT Corp/i);
  }
}
