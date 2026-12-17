const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');

test.describe('Offline', () => {
    test.use({ serviceWorkers: 'allow' });

    test('online reload replaces a stale cached versioned app script', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-js-async');
        await page.evaluate(async () => { await navigator.serviceWorker.ready; });
        await page.reload();
        await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
        await page.evaluate(async () => {
            const url = document.querySelector('script[src*="atlas.js"]').src;
            const cache = await caches.open('atlas-v2');
            await cache.put(url, new Response('window.staleAtlas = true;', { headers: { 'Content-Type': 'application/javascript' } }));
        });
        await page.reload();
        await page.locator('.tab[data-tab="examples"]').click();
        await expect(page.locator('[data-action="try-it"]')).toHaveText('Run ▸');
        await page.locator('[data-action="try-it"]').click();
        await expect(page.locator('#example-run')).toBeVisible();
        await expect(page).toHaveURL(/#m-js-async$/);
        expect(await page.evaluate(() => window.staleAtlas)).toBeUndefined();
    });

    test('the app and lessons you opened still load without a connection', async ({ page, context }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-functions');
        await expect(page.locator('#main h1')).toHaveText('Functions');
        await page.evaluate(async () => { await navigator.serviceWorker.ready; });
        // The first visit installs the worker; reload once so it controls the page and caches what it fetches.
        await page.reload();
        await expect(page.locator('#main h1')).toHaveText('Functions');
        await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

        await context.setOffline(true);
        await page.reload();
        await expect(page.locator('#main h1')).toHaveText('Functions');
        await page.locator('.tab[data-tab="quiz"]').click();
        await expect(page.locator('.quiz')).toBeVisible();
        await context.setOffline(false);
    });
});
