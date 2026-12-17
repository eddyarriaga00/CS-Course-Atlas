const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');

test('motion preserves navigation, visible content, and narrow layouts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await mockApi(page);
  await page.goto('/index.html#home');
  await expect(page.locator('.language-card')).toHaveCount(5);
  await page.locator('.hero-actions a[href="#languages"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#languages$/);
  await expect(page.locator('.language-card').first()).toBeVisible();
  await page.locator('.language-planned a[href="#course-csharp"]').click();
  await expect(page.locator('h1')).toContainText('C#');
  await expect(page.locator('.planned-project')).toBeVisible();
  await page.locator('.planned-project').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('reduced motion disables entrances and interactions including a live preference change', async ({ page }) => {
  await mockApi(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/index.html#home');
  await expect(page.locator('.language-card')).toHaveCount(5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  await page.goto('/index.html#languages');
  await expect(page.locator('.language-card').first()).toBeVisible();
  const styles = await page.locator('.language-card').first().evaluate(el => ({ transition: getComputedStyle(el).transitionDuration, opacity: getComputedStyle(el).opacity }));
  expect(styles).toEqual({ transition: '0s', opacity: '1' });
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.locator('.language-card[href="#course-python"]').click();
  await expect(page.locator('h1')).toContainText('Python');
});
