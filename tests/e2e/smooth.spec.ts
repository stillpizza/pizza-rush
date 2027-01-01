import { expect, test } from '@playwright/test';
import { accept, bake, goTo, skip, start, takeOut } from './game';

test('gemalte Bilder werden nie aus der Grafikkarte zurückgelesen, das hielte das Spiel an', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const { prototype } = CanvasRenderingContext2D;
    const { getImageData } = prototype;
    prototype.getImageData = function (...args) {
      // Nur wer das beim Anlegen ankündigt, hat sein Bild im normalen Speicher.
      if (this.getContextAttributes().willReadFrequently === false) {
        const { dataset } = document.documentElement;
        dataset.readBack = `${Number(dataset.readBack ?? 0) + 1}`;
      }
      return getImageData.apply(this, args);
    };
  });
  await start(page);
  await accept(page);
  await bake(page, 2);
  await goTo(page, 'oven');
  await skip(page, 8);
  await takeOut(page, 0, '(light|classic|crisp)');
  await goTo(page, 'finish');
  await page.waitForTimeout(500);
  await expect(page.locator('html')).not.toHaveAttribute('data-read-back');
});
