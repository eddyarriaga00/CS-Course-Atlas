const {test, expect} = require('@playwright/test');
const {mockApi} = require('./helpers/api-mock');

test('language learning is the first homepage course section and has a dedicated route', async ({page}) => {
  await mockApi(page);
  await page.goto('/index.html#home');
  await expect(page.locator('.language-card')).toHaveCount(5);
  await expect(page.locator('.language-card.recommended')).toContainText('Python');
  expect(await page.evaluate(() => !!(document.querySelector('.language-start').compareDocumentPosition(document.querySelector('.home-finder')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await page.locator('.hero-actions a[href="#languages"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#languages$/);
  await expect(page.locator('#main h1')).toBeVisible();
  await expect(page.locator('.language-related a')).toHaveCount(5);
  await expect(page.locator('.language-planned a')).toHaveCount(12);
  await page.locator('.language-planned a[href="#course-rust"]').click();
  await expect(page.locator('.notice .pill.soon')).toHaveText('Planned');
  await expect(page.locator('.notice')).toContainText('Next course to build');
});

test('language page supports direct links, Spanish, and mobile layout', async ({page}) => {
  await mockApi(page);
  await page.goto('/index.html#languages');
  await expect(page.locator('.language-card[href="#course-java"]')).toBeVisible();
  await page.locator('#lang-btn').click();
  await expect(page.locator('#main h1')).toHaveText('Aprende a programar. Construye desde aquí.');
  await expect(page.locator('.language-card.recommended')).toContainText('Recomendado para empezar');
  const width = await page.evaluate(() => ({doc: document.documentElement.scrollWidth, viewport: innerWidth}));
  expect(width.doc).toBeLessThanOrEqual(width.viewport + 1);
  await page.locator('.language-card[href="#course-python"]').click();
  await expect(page).toHaveURL(/#course-python$/);
  await expect(page.locator('#main h1')).toContainText('Python');
});
