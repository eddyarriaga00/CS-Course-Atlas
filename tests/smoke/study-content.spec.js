const {test, expect} = require('@playwright/test');
const {mockApi} = require('./helpers/api-mock');
test('example comments toggle even with a stale stylesheet, without changing source', async ({page}) => {
  await page.route('**/css/atlas.css*', async route => {
    const response = await route.fetch();
    const css = (await response.text()).replace(/\.comments-hidden \.hljs-comment\s*\{[^}]*\}/g, '');
    await route.fulfill({ response, body: css });
  });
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

test('recall cards extend a module deck without moving existing definition cards', async ({page}) => {
  await mockApi(page);
  await page.goto('/index.html#m-python-first-programs');
  await expect(page.locator('[data-tab="examples"]').first()).toBeVisible();
  const result = await page.evaluate(() => {
    const id = 'python-first-programs', m = DATA.full[id], cards = moduleStudyCards(id);
    return { count: cards.length, expected: m.definitions.length + m.selfCheckAnswers.length,
      first: cards[0], original: m.definitions[0], recall: cards[m.definitions.length],
      question: m.selfCheck.en[0], answer: m.selfCheckAnswers[0] };
  });
  expect(result.count).toBe(result.expected);
  expect(result.first).toEqual(result.original);
  expect(result.recall.term.en).toBe(result.question);
  expect(result.recall.definition).toEqual(result.answer);
});

test('inline runs replace output, show errors, and keep the example selected', async ({page}) => {
  await mockApi(page);
  await page.goto('/index.html#m-js-async');
  await page.locator('.tab[data-tab="examples"]').click();
  await page.locator('[data-ex="1"]').click();
  await page.evaluate(() => { DATA.full['js-async'].examples.sets[0].code.javascript = "console.log('fresh result')"; });
  const run = page.locator('[data-action="try-it"]');
  await run.click();
  await expect(page.locator('#example-out')).toHaveText('fresh result\n');
  await run.click();
  await expect(page.locator('#example-out')).toHaveText('fresh result\n');
  await expect(page.locator('#example-run')).toHaveCount(1);
  await page.evaluate(() => { DATA.full['js-async'].examples.sets[0].code.javascript = "throw new Error('inline failure')"; });
  await run.click();
  await expect(page.locator('#example-out .err')).toContainText('inline failure');
  await expect(page).toHaveURL(/#m-js-async$/);
  await expect(page.locator('[data-ex="1"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-ex="2"]').click();
  await expect(page.locator('#example-run')).toHaveCount(0);
});
