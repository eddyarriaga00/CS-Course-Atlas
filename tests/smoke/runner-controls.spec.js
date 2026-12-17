const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');
async function playground(page, lang = 'javascript') {
  await mockApi(page);
  await page.goto('/index.html#playground');
  await page.locator(`[data-action="pg-lang"][data-v="${lang}"]`).click();
}

test('keyboard run consumes input, stops and restarts without stale output', async ({ page }) => {
  await playground(page);
  await page.locator('.runner-input').fill('Ada\n42');
  await page.locator('#pg-code').fill("console.log(prompt()); console.log(readline()); console.log(prompt() === null);");
  await page.locator('#pg-code').press('Control+Enter');
  await expect(page.locator('#pg-out')).toHaveText('Ada\n42\ntrue\n');
  await page.locator('#pg-code').fill("console.log('started'); setInterval(() => console.log('tick'), 100);");
  await page.locator('[data-action="pg-run"]').click();
  await expect(page.locator('#pg-out')).toContainText('tick');
  const stop = page.locator('[data-action="runner-stop"]');
  await stop.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pg-status')).toHaveText('Stopped');
  await expect(stop).toBeDisabled();
  await page.locator('#pg-code').fill("console.log('new run');");
  await page.locator('[data-action="pg-run"]').click();
  await expect(page.locator('#pg-out')).toHaveText('new run\n');
  await expect(page.locator('#pg-out')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#pg-code').fill("throw new Error('runner error');");
  await page.locator('[data-action="pg-run"]').click();
  await expect(page.locator('#pg-out .err')).toContainText('runner error');
  await expect(stop).toBeDisabled();
  await expect(page.locator('.runner-progress')).toContainText('Finished');
});

test('inline run keeps its location and can be stopped', async ({ page }) => {
  await mockApi(page);
  await page.goto('/index.html#m-js-async');
  await page.locator('.tab[data-tab="examples"]').click();
  await page.evaluate(() => { DATA.full['js-async'].examples.main.code.javascript = "console.log('running inline'); while(true) {}"; });
  await page.locator('[data-action="try-it"]').click();
  await expect(page.locator('#example-out')).toContainText('running inline');
  await page.locator('[data-action="runner-stop"]').click();
  await expect(page.locator('#example-status')).toHaveText('Stopped');
  await expect(page).toHaveURL(/#m-js-async$/);
});

test('preview Stop removes the running frame and permits another preview', async ({ page }) => {
  await playground(page, 'html');
  await page.locator('[data-action="pg-run"]').click();
  await expect(page.frameLocator('#pg-frame').locator('body')).not.toBeEmpty();
  await page.locator('[data-action="runner-stop"]').click();
  await expect(page.locator('#pg-frame')).toHaveCount(0);
  await page.locator('[data-action="pg-run"]').click();
  await expect(page.frameLocator('#pg-frame').locator('body')).not.toBeEmpty();
});

test('runner controls fit the viewport and preserve code when changing language', async ({ page }) => {
  await playground(page);
  await page.locator('#pg-code').fill("console.log('keep my code');");
  await page.locator('[data-action="pg-lang"][data-v="python"]').click();
  await expect(page.locator('#pg-code')).toHaveValue("console.log('keep my code');");
  const bounds = await page.locator('.runner-controls').boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
});

test('Spanish preferences translate runner controls and survive reload', async ({ page }) => {
  await mockApi(page);
  await page.goto('/index.html#profile');
  await page.locator('#si-email').fill('ana');
  await page.locator('#si-pass').fill('correct-horse');
  await page.locator('#signin-submit').click();
  await expect(page.locator('body')).toHaveClass(/signed-in/);
  await page.goto('/index.html#profile');
  await page.locator('[data-action="set-lang"][data-v="es"]').click();
  await page.goto('/index.html#playground');
  await expect(page.locator('[data-action="pg-run"]')).toHaveText('Ejecutar ▸');
  await expect(page.locator('[data-action="runner-stop"]')).toHaveText('Detener');
  await expect(page.locator('.runner-controls label')).toContainText('Entrada del programa');
  await page.reload();
  await expect(page.locator('[data-action="runner-stop"]')).toHaveText('Detener');
});
