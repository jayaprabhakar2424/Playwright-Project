import {test} from '@playwright/test';
test('multi select',async({page})=>{
await page.goto("https://letcode.in/dropdowns");
await page.locator("#superheros").scrollIntoViewIfNeeded();
await page.locator("#superheros").selectOption([{value:"am"},{label:"Aquaman"},{index:3}]);
await page.waitForTimeout(4000);
})
