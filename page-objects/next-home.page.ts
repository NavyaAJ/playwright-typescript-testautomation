import type { Locator, Page } from '@playwright/test';

/**
 * Page object for Next UK homepage and global chrome (search, consent).
 * Selectors are defensive because markup and A/B tests can change.
 */
export class NextHomePage {
  constructor(private readonly page: Page) {}

  private blockingMessage(): Locator {
    return this.page.getByText(/Oops, something went wrong/i);
  }

  async goto(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.dismissConsentIfPresent();
  }

  /**
   * Common consent / cookie patterns on UK retail sites.
   */
  async dismissConsentIfPresent(): Promise<void> {
    const candidates = [
      this.page.getByRole('button', { name: /accept all cookies/i }),
      this.page.getByRole('button', { name: /allow all/i }),
      this.page.getByRole('button', { name: /^accept$/i }),
    ];
    for (const locator of candidates) {
      try {
        if (await locator.isVisible({ timeout: 2500 })) {
          await locator.click();
          await locator.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => undefined);
          return;
        }
      } catch {
        /* try next */
      }
    }
  }

  async assertApplicationLaunched(): Promise<void> {
    await this.assertNotBlocked();
    await this.page.waitForURL(/next\.co\.uk/i, { timeout: 30_000 });
    const signedInOrAuth = this.page.getByRole('link', { name: /sign in/i });
    const register = this.page.getByRole('link', { name: /register/i });
    const hasAuthChrome =
      (await signedInOrAuth.isVisible().catch(() => false)) ||
      (await register.isVisible().catch(() => false));
    if (!hasAuthChrome) {
      await this.page.getByRole('heading', { level: 1 }).first().waitFor({ state: 'visible' });
    }
  }

  async assertNotBlocked(): Promise<void> {
    const blocked = await this.blockingMessage().isVisible().catch(() => false);
    if (blocked) {
      throw new Error(
        'Next.co.uk showed the generic error / bot-interstitial page. Run with HEADLESS=false, use a normal desktop Chrome channel, or try from a network that is not blocked by the site.'
      );
    }
  }

  /**
   * Opens search UI if it is behind a control, then fills the query and submits.
   */
  async searchFor(query: string): Promise<void> {
    await this.assertNotBlocked();
    const searchbox = this.page.getByRole('searchbox');
    if (!(await searchbox.isVisible().catch(() => false))) {
      const openSearch = this.page
        .getByRole('button', { name: /search/i })
        .or(this.page.getByRole('link', { name: /search/i }))
        .first();
      await openSearch.click({ timeout: 10_000 }).catch(() => undefined);
    }
    const input = this.page
      .getByRole('searchbox')
      .or(this.page.getByPlaceholder(/search/i))
      .or(this.page.locator('input[type="search"]'))
      .or(this.page.locator('header input[type="text"]'))
      .first();
    await input.waitFor({ state: 'visible', timeout: 20_000 });
    await input.fill(query);
    await input.press('Enter');
    await this.page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined);
  }

  async assertSearchContextVisible(keyword: string): Promise<void> {
    await this.assertNotBlocked();
    const pattern = new RegExp(keyword, 'i');
    const inUrl = new RegExp(`q=|search|keywords=.*${keyword}`, 'i').test(
      this.page.url()
    );
    const inPage = await this.page.getByText(pattern).first().isVisible().catch(() => false);
    const titleHas = pattern.test(await this.page.title());
    if (!inUrl && !inPage && !titleHas) {
      throw new Error(
        `Could not confirm search context for "${keyword}". URL: ${this.page.url()}`
      );
    }
  }
}
