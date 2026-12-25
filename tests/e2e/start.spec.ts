import { expect, test } from '@playwright/test';

test('Spiel startet ohne Fehler', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-scene', /closed|start/);
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute(
    'data-version',
    /^\d+\.\d+\.\d+ \([0-9a-f]{7}\)$/,
  );
  await page.screenshot({ path: info.outputPath('start.png') });
  expect(errors).toEqual([]);
});
