import{ test} from '@playwright/test';
test("dropdown test", async({ page }) => {
    await page.goto("https://testautomationpractice.blogspot.com/");
    await page.getByLabel("Male", { exact: true}).check();
    await page.getByRole("checkbox", { name: "Sunday" }).check();
    await page.getByRole("checkbox", { name: "Monday" }).check();
    await page.getByRole("checkbox", { name: "Sunday" }).uncheck();
    await page.waitForTimeout(4000);
    const element = page.locator("#country");
    await element.selectOption({value: "germany"});
    await page.waitForTimeout(3000);
    await element.selectOption({label: "China"});
    await page.waitForTimeout(3000);
    await element.selectOption({index: 1});
    await page.waitForTimeout(3000);

})