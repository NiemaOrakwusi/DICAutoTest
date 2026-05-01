/**
 * Navigation chrome at the top of public marketing pages.
 */
export class Header {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  brandLink() {
    return this.page.getByRole('link', { name: /dynamgenix/i }).first();
  }

  talkToUs() {
    return this.page.getByRole('link', { name: /talk to dynamgenix/i });
  }

  vulnProScanNav() {
    return this.page.getByRole('link', { name: /vuln pro scan/i }).first();
  }

  /**
   * Mobile / compact navigation toggle when present.
   */
  menuToggle() {
    return this.page.getByRole('button', {
      name: /menu|open navigation|toggle navigation/i,
    });
  }
}
