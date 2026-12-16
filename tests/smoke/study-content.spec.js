const {test, expect} = require('@playwright/test');
const {mockApi} = require('./helpers/api-mock');
test('example comments toggle without changing source', async ({page}) => {
  await mockApi(page);
  await page.goto('/index.html#m-java-basics');
  await page.locator('[data-tab="examples"]').first().click();
  const code = page.locator('#code-block');
  await expect(code).toContainText('Atlas study guide:');
  const source = await code.textContent();
  const toggle = page.getByRole('button', {name:'Hide comments', exact:true});
  await expect(toggle).toBeVisible({timeout:20000});
  await toggle.click();
  await expect(code).toHaveClass(/comments-hidden/);
  await expect(code.locator('.hljs-comment').first()).toBeHidden();
  expect(await code.textContent()).toBe(source);
  await page.getByRole('button', {name:'Show comments', exact:true}).click();
  await expect(code.locator('.hljs-comment').first()).toBeVisible();
  expect(await code.textContent()).toBe(source);
});
