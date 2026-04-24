import { After, Before, setDefaultTimeout } from '@cucumber/cucumber';
import { NextWorld } from './world';

setDefaultTimeout(120_000);

Before(async function (this: NextWorld) {
  await this.initBrowser();
});

After(async function (this: NextWorld) {
  await this.closeBrowser();
});
