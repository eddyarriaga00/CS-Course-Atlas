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
