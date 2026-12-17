const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');
for (const [lang, code, expected] of [
  ['python', "name = input()\nprint('Hello ' + name)", 'Hello Ada'],
  ['c', '#include <stdio.h>\nint main(void) { char name[40]; scanf("%39s", name); printf("Hello %s\\n", name); return 0; }', 'Hello Ada'],
  ['cpp', '#include <iostream>\n#include <string>\nint main() { std::string name; std::cin >> name; std::cout << "Hello " << name << "\\n"; }', 'Hello Ada']
]) {
  test(`${lang} executes with supplied stdin`, async ({ page }) => {
    test.setTimeout(180000);
    await mockApi(page);
    await page.goto('/index.html#playground');
    await page.locator(`[data-action="pg-lang"][data-v="${lang}"]`).click();
    await page.locator('.runner-input').fill('Ada\n');
    await page.locator('#pg-code').fill(code);
    await page.locator('[data-action="pg-run"]').click();
    await page.locator('[data-action="runner-stop"]').click();
    await expect(page.locator('#pg-status')).toHaveText('Stopped');
    await page.locator('[data-action="pg-run"]').click();
    await expect(page.locator('#pg-out')).toContainText(expected, { timeout: 150000 });
    await expect(page.locator('[data-action="runner-stop"]')).toBeDisabled();
  });
}
