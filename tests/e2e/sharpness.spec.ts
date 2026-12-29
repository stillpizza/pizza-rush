import { expect, test } from '@playwright/test';
import { openGame } from './open';

// Auflösung eines echten iPhones
test.use({ deviceScaleFactor: 3 });

test('das Bild nutzt die volle Auflösung, und Berührungen treffen', async ({ page }) => {
  await openGame(page);
  const canvas = page.locator('canvas');
  const box = (await canvas.boundingBox())!;
  const pixels = await canvas.evaluate((element: HTMLCanvasElement) => element.width);
  expect(Math.abs(pixels - box.width * 3)).toBeLessThan(3);

  const click = (x: number, y: number) =>
    page.mouse.click(box.x + (x / 393) * box.width, box.y + (y / 659) * box.height);
  // Knapp innerhalb der Ecken des Musikschalters, dann knapp darunter und auf „Endloses Spiel“.
  const html = page.locator('html');
  await click(208, 590);
  await expect(html).toHaveAttribute('data-music', 'off');
  await click(371, 636);
  await expect(html).toHaveAttribute('data-music', 'on');
  await click(291, 649);
  await expect(html).toHaveAttribute('data-music', 'on');
  await expect(html).toHaveAttribute('data-scene', 'start');
  await click(291, 575);
  await expect(html).toHaveAttribute('data-scene', 'play');
});

test('auch quer geladen ist das Bild nach dem Drehen scharf', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Nur Handys werden gedreht.');
  await page.setViewportSize({ width: 660, height: 390 });
  await openGame(page);
  await page.setViewportSize({ width: 390, height: 660 });
  const canvas = page.locator('canvas');
  await expect
    .poll(async () => {
      const pixels = await canvas.evaluate((element: HTMLCanvasElement) => element.width);
      return Math.abs(pixels - (await canvas.boundingBox())!.width * 3);
    })
    .toBeLessThan(3);
});
