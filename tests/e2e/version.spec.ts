import { expect, test, type Page } from '@playwright/test';
import { expectState, MODE, QUIT, SETTLE_MS, tap, YES } from './game';
import { openGame, setHidden } from './open';

/** Veröffentlicht scheinbar diese Version und zählt, wie oft die Seite lädt. */
async function publish(page: Page) {
  const state = { version: '', loads: 0 };
  page.on('load', () => state.loads++);
  await page.route('**/version.json?*', (route) =>
    state.version ? route.fulfill({ json: { version: state.version } }) : route.continue(),
  );
  return state;
}

test('gibt es beim Öffnen eine neue Version, lädt das Spiel genau einmal neu', async ({ page }) => {
  const published = await publish(page);
  published.version = '99.0.0 (abcdef0)';
  await page.goto('./');
  await expect.poll(() => published.loads).toBe(2);
  // Kommt trotzdem wieder die alte Seite, bleibt es dabei.
  await expectState(page, 'scene', /closed|start/);
  await page.waitForTimeout(1000);
  expect(published.loads).toBe(2);
});

test('mitten im Spiel lädt nichts neu, erst zurück auf dem Startbildschirm', async ({ page }) => {
  const published = await publish(page);
  await openGame(page);
  await tap(page, MODE.endless);
  await expectState(page, 'scene', 'play');
  published.version = '99.0.0 (abcdef0)';
  const asked = page.waitForResponse('**/version.json?*');
  await setHidden(page, true);
  await setHidden(page, false);
  await asked;
  await page.waitForTimeout(500);
  await expectState(page, 'scene', 'play');
  expect(published.loads).toBe(1);

  // Nach der Rückkehr steht die Pause da.
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, QUIT);
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, YES);
  await expect.poll(() => published.loads).toBe(2);
});

test('ohne Antwort startet das Spiel wie sonst', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/version.json?*', (route) => route.abort());
  await openGame(page);
  expect(errors).toEqual([]);
});

test('bis der Startbildschirm steht, ist ein Ladebild zu sehen', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/assets/*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('./', { waitUntil: 'commit' });
  await expect(page.locator('#loading .pizza')).toBeVisible();
  release();
  await expectState(page, 'scene', /closed|start/);
  await expect(page.locator('#loading')).toBeHidden();
});

test('wer sofort losspielt, wartet kurz auf die übrigen Bilder', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/map-*.svg', async (route) => {
    await held;
    await route.continue();
  });
  await openGame(page);
  await page.waitForTimeout(SETTLE_MS);
  // Der zweite Tipp eines Doppeltipps beginnt kein zweites Spiel.
  await tap(page, MODE.endless, 2);
  await expect(page.locator('#loading')).toBeVisible();
  await expectState(page, 'scene', 'start');
  release();
  await expectState(page, 'scene', 'play');
  await expect(page.locator('#loading')).toBeHidden();
});
