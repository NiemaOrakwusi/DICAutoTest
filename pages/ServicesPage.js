import { BasePage } from './BasePage.js';

/**
 * Service and capability anchors rendered on https://dynamgenix.com.
 */
export class ServicesPage extends BasePage {
  constructor(page, logger = null) {
    super(page, logger);
  }
  servicesAnchor() {
    return this.page.locator('#services');
  }

  offeringsAnchor() {
    return this.page.locator('#offerings');
  }

  whyUsAnchor() {
    return this.page.locator('#why-us');
  }

  productSpotlightHeading() {
    return this.page.getByRole('heading', {
      name: /vuln pro scan: vulnerability scanning aligned with dynamgenix/i,
    });
  }

  cybersecurityServicesEyebrow() {
    return this.page.getByText('Cybersecurity services', { exact: true });
  }
}
