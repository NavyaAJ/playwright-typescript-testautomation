import { Given, Then, When } from '@cucumber/cucumber';
import { NextWorld } from '../support/world';
import { NextHomePage } from '../../page-objects/next-home.page';

Given('I launch the Next UK application', async function (this: NextWorld) {
  const home = new NextHomePage(this.page);
  await home.goto();
});

Then('I should see the Next UK homepage', async function (this: NextWorld) {
  const home = new NextHomePage(this.page);
  await home.assertApplicationLaunched();
});

When('I search for {string}', async function (this: NextWorld, query: string) {
  const home = new NextHomePage(this.page);
  await home.searchFor(query);
});

Then('I should see search results or suggestions for {string}', async function (
  this: NextWorld,
  keyword: string
) {
  const home = new NextHomePage(this.page);
  await home.assertSearchContextVisible(keyword);
});
