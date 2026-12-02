import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://www.amazon.com/');
  await page.getByRole('searchbox', { name: 'Search Amazon' }).click();
  await page.getByRole('searchbox', { name: 'Search Amazon' }).fill('iphone');
  await page.getByRole('searchbox', { name: 'Search Amazon' }).click();
  await page.getByRole('searchbox', { name: 'Search Amazon' }).press('Enter');
  await page.getByRole('link', { name: 'Sponsored Ad - iPhone 16' }).click();
  await page.goto('https://www.amazon.com/Apple-iPhone-Silicone-MagSafe-Control/dp/B0DGHM5N6V/ref=sr_1_1_sspa?crid=1U9NRYCJ7SSJ0&dib=eyJ2IjoiMSJ9.SepxW1AZq9RFZkzHioMHcFMFf1xd5I6mTL3cK4-0dxQIOjpc3TqHciGRIyz5wQcJdhWGoDs5Nttryk_Sv3etbK847lYAnypwTYXMjc85yOVaP_vvR7A_anDqnnSqDmyyfLyq02dDdiNdNck-d_nTPY_CUSM25h-6asKiCHJG2hI-PyAEcUawwZcJJN46iYHJ338_yB_mQGJcH2LnOKkHeklQycFN2h-fqo5vPFpFh1U.Ru6DXzdEhIf7ToNpMPtuRDbMrUmBiJ_UTItTa6wfAo8&dib_tag=se&keywords=iphone&qid=1778064337&sprefix=iphone%2Caps%2C478&sr=8-1-spons&sp_csd=d2lkZ2V0TmFtZT1zcF9hdGY&th=1');
  console.log(await page.locator('#corePriceDisplay_desktop_feature_div').getByText('4,664.', { exact: true }).allInnerTexts());
  await page.screenshot({path:"visiblepage.jpeg",fullpage:true});
 
});
 