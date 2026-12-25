const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');
const plans = require('../../data/planned-courses.json');

// One test per course, so a slow browser has the full time limit for each of them.
for (const p of plans) {
  test(`planned course ${p.id} has linked prerequisites, eight bilingual modules, and a final project`, async ({ page }) => {
    await mockApi(page);
    await page.goto(`/index.html#course-${p.id}`);
    await expect(page.locator('h1')).toHaveText(p.title.en);
    await expect(page.locator('.notice .pill.soon')).toHaveText('Planned');
    await expect(page.locator('.outline-mod')).toHaveCount(8);
    await expect(page.locator('.outline-topics li')).toHaveCount(24);
    await expect(page.locator('.planned-project h2')).toHaveText(p.finalProject.title.en);
    await expect(page.locator('.planned-prerequisites a')).toHaveCount(p.prerequisites.length);
    for (const id of p.prerequisites) await expect(page.locator(`.planned-prerequisites a[href="#course-${id}"]`)).toBeVisible();
    await expect(page.locator('a[href^="#m-"]')).toHaveCount(0);
    await page.locator('#lang-btn').click();
    await expect(page.locator('h1')).toHaveText(p.title.es);
    await expect(page.locator('.outline-mod h3').first()).toHaveText(p.outline[0].title.es);
    await expect(page.locator('.outline-topics li').first()).toHaveText(p.outline[0].topics[0].es);
    await expect(page.locator('.planned-project h2')).toHaveText(p.finalProject.title.es);
    await page.locator('#lang-btn').click();
  });
}

test('planned catalog, roadmap, and global search expose Rust without changing live course counts', async ({ page }) => {
  await mockApi(page);
  await page.goto('/index.html#courses');
  await page.locator('[data-action="cat-filter"][data-k="status"][data-v="soon"]').click();
  await expect(page.locator('.cat-tile')).toHaveCount(plans.length);
  await page.locator('.cat-tile[href="#course-rust"]').click();
  await expect(page.locator('.notice')).toContainText('Next course to build');
  await page.locator('.planned-prerequisites a[href="#course-python"]').click();
  await expect(page.locator('h1')).toContainText('Python');
  await page.goto('/index.html#roadmap');
  await expect(page.locator('.planned-card')).toHaveCount(plans.length);
  await expect(page.locator('.planned-card').first()).toContainText('Rust');
  await page.goto('/index.html#home');
  await expect(page.locator('.hero .home-eyebrow')).toContainText('60 courses');
  if (await page.locator('#search-btn').isVisible()) await page.locator('#search-btn').click();
  await page.locator('#search-input').fill('rust');
  await page.locator('#search-results a[href="#course-rust"]').click();
  await expect(page.locator('.outline-mod')).toHaveCount(8);
});
