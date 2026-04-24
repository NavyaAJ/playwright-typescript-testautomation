import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, chromium, Page } from '@playwright/test';
import type { CucumberWorldParameters } from './parameters';

export class NextWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;

  constructor(options: IWorldOptions<CucumberWorldParameters>) {
    super(options);
  }

  baseURL(): string {
    return (
      this.parameters.baseURL ??
      process.env.NEXT_BASE_URL ??
      'https://www.next.co.uk/'
    );
  }

  async initBrowser(): Promise<void> {
    const headless = process.env.HEADLESS !== 'false';
    const channel =
      process.env.PLAYWRIGHT_CHANNEL === 'chrome' ? ('chrome' as const) : undefined;
    this.browser = await chromium.launch({
      headless,
      channel,
      args: ['--disable-blink-features=AutomationControlled'],
    });
    this.context = await this.browser.newContext({
      baseURL: this.baseURL(),
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
      locale: 'en-GB',
    });
    await this.context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });
    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(45_000);
  }

  async closeBrowser(): Promise<void> {
    await this.context?.close().catch(() => undefined);
    await this.browser?.close().catch(() => undefined);
  }
}

setWorldConstructor(NextWorld);
