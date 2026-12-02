import {test,chromium,expect} from "@playwright/test";
test("login",async()=>{
    const browser = await chromium.launch();
    const tab = await browser.newContext();
    const page = await tab.newPage();
    await page.goto("https://testautomationpractice.blogspot.com/");
    await expect(page).toHaveTitle("Automation Testing Practice");
    // await page.locator("#name").fill("jayaprabhakar");
    await page.locator("#email").fill("jaya.prabhakar22@gmail.com");
    await page.locator('[placeholder="Enter Phone"]').fill("2424");
    await page.waitForTimeout(4000);
    // await page.locator('//input[@maxlength="15"]');
    // const name = await page.locator('//label[text()="Name:"]').isVisible();
    // console.log(name);
    await page.locator('//input[contains(@placeholder="name"]');
    await page.locator('//input[contains(text(),"name"]');
    // await page.locator('(//input[@id="name"][1])').fill("2424");
    await page.waitForTimeout(4000);
    await page.getByPlaceholder("Enter Name").fill("jp");
    // const email = await page.getByLabel("Enter EMail").isVisible();
    // console.log(email);
    const test= await page.getByText("Online Trainings").innerText();
    console.log(test);
})