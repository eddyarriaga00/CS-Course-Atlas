const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');

test('home exposes available courses, search, levels, and recovery from no results', async ({ page }, testInfo) => {
  await mockApi(page);
  await page.goto('/index.html#home');
  const cards = page.locator('#home-course-results .course');
  await expect(cards).toHaveCount(6);
  const total = await page.evaluate(() => liveTracks().length);
  await expect(page.locator('.hero .home-eyebrow')).toContainText(String(total));
  if (testInfo.project.name === 'chromium' || testInfo.project.name === 'mobile-chromium') {
    await page.screenshot({ path: `/tmp/atlas-home-${testInfo.project.name}.png`, fullPage: true });
  }
  await page.locator('[data-action="home-show-all"]').click();
  await expect(cards).toHaveCount(total);
  await page.locator('#home-course-search').fill('machine learning');
  await expect(page.locator('#home-course-results a[href="#course-machine-learning"]')).toBeVisible();
  await expect(page.locator('#home-course-search')).toBeFocused();
  await page.locator('#home-course-search').fill('not-a-real-course-123');
  await expect(cards).toHaveCount(0);
  await expect(page.locator('.home-empty')).toContainText('No courses match');
  await page.locator('[data-action="home-search-reset"]').click();
  await expect(cards).toHaveCount(6);
  await page.locator('#home-course-level').selectOption('advanced');
  const levels = await cards.evaluateAll(nodes => nodes.map(n => n.querySelector('.levels').textContent));
  expect(levels.length).toBeGreaterThan(0);
  expect(levels.every(level => level.includes('Advanced'))).toBe(true);
  await cards.first().click();
  await expect(page).toHaveURL(/#course-/);
});

test('home discovery supports keyboard, Spanish, and narrow screens', async ({ page }) => {
  await mockApi(page);
  await page.goto('/index.html#home');
  await page.locator('#home-course-search').fill('python');
  await page.locator('#home-course-search').press('Tab');
  await expect(page.locator('#home-course-level')).toBeFocused();
  await page.locator('#lang-btn').click();
  await expect(page.locator('#home-find-title')).toHaveText('Encuentra tu próximo curso');
  await expect(page.locator('#home-course-search')).toHaveValue('python');
  await expect(page.locator('.home-result-count')).toContainText('cursos disponibles');
  const width = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, viewport: innerWidth }));
  expect(width.doc).toBeLessThanOrEqual(width.viewport + 1);
  await page.locator('[data-action="home-search-reset"]').click();
  await page.locator('#home-course-search').fill('programación');
  await expect(page.locator('#home-course-results .course').first()).toBeVisible();
});
