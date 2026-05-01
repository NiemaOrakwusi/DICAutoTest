import { BasePage } from './BasePage.js';
import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';

/**
 * Dynamgenix marketing homepage (single-page sections).
 */
export class HomePage extends BasePage {
  constructor(page, logger = null) {
    super(page, logger);
    this.header = new Header(page);
    this.footer = new Footer(page);
  }

  primaryNav() {
    return this.page.getByRole('navigation', { name: 'Primary' });
  }

  navLinkServices() {
    return this.primaryNav().getByRole('link', { name: 'Services', exact: true });
  }

  navLinkWhatWeOffer() {
    return this.primaryNav().getByRole('link', { name: /what we offer/i });
  }

  navLinkProduct() {
    return this.primaryNav().getByRole('link', { name: /vuln pro scan/i });
  }

  navLinkContact() {
    return this.primaryNav().getByRole('link', { name: 'Contact', exact: true });
  }

  exploreVulnProScanButton() {
    return this.primaryNav().getByRole('link', { name: /explore vuln pro scan/i });
  }

  skipToContentLink() {
    return this.page.getByRole('link', { name: /skip to content/i });
  }

  enterprisePositioningLine() {
    return this.page.getByText(/enterprise cybersecurity\s*&\s*it risk/i);
  }

  mainHeading() {
    return this.page.getByRole('heading', {
      name: /cyber risk assessments.*penetration testing/i,
    });
  }

  alternateHeroHeading() {
    return this.page.getByRole('heading', { level: 1 });
  }

  talkToLink() {
    return this.page.getByRole('link', { name: /talk to dynamgenix/i });
  }

  tryDemoLink() {
    return this.page.getByRole('link', { name: /try vuln pro scan demo/i });
  }

  servicesSectionHeading() {
    return this.page.getByRole('heading', { name: /cybersecurity services built for/i });
  }

  offeringsSectionHeading() {
    return this.page.getByRole('heading', { name: /what we offer across cybersecurity engagements/i });
  }

  capabilitiesHeading() {
    return this.page.getByRole('heading', { name: /what we offer across cybersecurity engagements/i });
  }

  contactSectionHeading() {
    return this.page.getByRole('heading', { name: /^contact$/i });
  }

  vulnScanSectionHeading() {
    return this.page.getByRole('heading', {
      name: /vuln pro scan:/i,
    });
  }

  whySectionHeading() {
    return this.page.getByRole('heading', {
      name: /a modern cybersecurity partner/i,
    });
  }

  openVulnProScanLink() {
    return this.page.getByRole('link', { name: /visit vulnproscan\.com/i }).first();
  }

  corporateHeadquartersHeading() {
    return this.page.getByRole('heading', { name: /corporate headquarters/i });
  }

  cyberAssistantFloatingButton() {
    return this.page.getByRole('button', {
      name: /dynamgenix cyber assistant|cyber assistant/i,
    });
  }

  mobileMenuOpenButton() {
    return this.page.locator('[aria-controls="mobile-nav"]').first();
  }

  mobileNavPanel() {
    return this.page.locator('#mobile-nav');
  }

  serviceCapabilityCard(kind) {
    const labels = {
      assessments: /^cyber risk assessments$/i,
      penTest: /^penetration testing services$/i,
      cloudIdentity: /^cloud & identity risk management$/i,
      simulatedAttacks: /simulated cyber-attacks/i,
      cloudRisk: /^cloud risk management$/i,
    };
    return this.page.getByRole('heading', { name: labels[kind] });
  }

  mainRegion() {
    return this.page.locator('main#main');
  }

  async focusHero() {
    const hero = this.mainHeading().or(this.alternateHeroHeading());
    await hero.scrollIntoViewIfNeeded();
  }
}
