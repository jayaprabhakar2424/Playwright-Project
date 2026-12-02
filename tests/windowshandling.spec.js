import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://testautomationpractice.blogspot.com/');
  const page1Promise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'New Tab' }).click();
  const page1 = await page1Promise;
  const page3Promise = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Popup Windows' }).click();
  const page3 = await page3Promise;
  await page.getByRole('button', { name: 'Point Me' }).click();
});