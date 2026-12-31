import { expect, test, type Page } from '@playwright/test';
import { expectState, PAUSE, readState, start, tap } from './game';
import { openGame } from './open';

const traffic = (page: Page) => readState(page, 'traffic');

test('Am Tresen ist gleich etwas los, und es bewegt sich', async ({ page }) => {
  await start(page);
  const before = await traffic(page);
  for (const who of ['taxi@', 'cloud@', 'walker-dog@']) expect(before).toContain(who);
  await expect.poll(() => traffic(page)).not.toBe(before);
});

test('In der Pause steht auch die Straße still', async ({ page }) => {
  await start(page);
  await tap(page, PAUSE);
  await expectState(page, 'paused', 'menu');
  const before = await traffic(page);
  await page.waitForTimeout(1000);
  expect(await traffic(page)).toBe(before);
});

test('Hinter dem Startbildschirm fährt der Verkehr', async ({ page }) => {
  await openGame(page);
  const before = await traffic(page);
  expect(before).toContain('@');
  await expect.poll(() => traffic(page)).not.toBe(before);
});

test('Mit reduzierter Bewegung steht ein Bild mit Taxi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  const before = await traffic(page);
  expect(before).toContain('taxi@');
  await page.waitForTimeout(1000);
  expect(await traffic(page)).toBe(before);
});
