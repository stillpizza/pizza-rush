import { expect, test } from '@playwright/test';

test('Spiel startet ohne Fehler', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'start');
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({ path: info.outputPath('start.png') });
  expect(errors).toEqual([]);
});
