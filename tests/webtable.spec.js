import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://testautomationpractice.blogspot.com/');
  console.log(await page.getByText('Static Web Table BookName').allInnerTexts());
//   console.log(await page.locator("#HTML1 tbody tr td").allInnerTexts());
//   console.log(await page.getByRole('columnheader', { name: 'BookName' }).allInnerTexts());
//   console.log(await page.getByRole('columnheader', { name: 'Author' }).allInnerTexts());
//   console.log(await page.getByRole('columnheader', { name: 'Subject' }).allInnerTexts());
//   console.log(await page.locator('#HTML1').getByRole('columnheader', { name: 'Price' }).allInnerTexts());
});