import { expect, test } from '@playwright/test';
import { readTracks, recordTracks } from './tracks';

test.skip(({ browserName }) => browserName !== 'chromium', 'Nur Chromium kennt diese Einstellung.');
test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

test('erlaubt der Browser den Ton sofort, läuft die Musik ohne Berührung', async ({ page }) => {
  await recordTracks(page);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'start');
  await expect(page.locator('html')).toHaveAttribute('data-audio', 'running');
  await expect.poll(() => readTracks(page)).toHaveLength(1);
});
