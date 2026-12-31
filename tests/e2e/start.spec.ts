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

test('Browser-Tab und Home-Bildschirm haben ein Symbol', async ({ page }) => {
  await page.goto('./');
  for (const rel of ['icon', 'apple-touch-icon']) {
    const size = await page.locator(`link[rel="${rel}"]`).evaluate(async (link) => {
      const image = new Image();
      image.src = (link as HTMLLinkElement).href;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    });
    expect(size).toEqual([180, 180]);
  }
});

test('vom Home-Bildschirm startet das Spiel ohne Browserleiste', async ({ page }) => {
  await page.goto('./');
  const href = await page
    .locator('link[rel="manifest"]')
    .evaluate((link) => (link as HTMLLinkElement).href);
  const manifest = (await (await page.request.get(href)).json()) as {
    display: string;
    start_url: string;
    icons: { src: string }[];
  };
  expect(manifest.display).toBe('standalone');
  expect(new URL(manifest.start_url, href).href).toBe(page.url());
  for (const { src } of manifest.icons) {
    const icon = await page.request.get(new URL(src, href).href);
    expect(icon.headers()['content-type']).toBe('image/png');
  }
});

test.describe('ganzer Bildschirm eines iPhones', () => {
  test.use({ viewport: { width: 393, height: 793 } });
  test('das ganze Spielfeld ist zu sehen', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-scene', /closed|start/);
    const { x, y, width, height } = (await page.locator('canvas').boundingBox())!;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(width).toBeCloseTo(393, 0);
    expect(y).toBeCloseTo((793 - height) / 2, 0);
  });
});
