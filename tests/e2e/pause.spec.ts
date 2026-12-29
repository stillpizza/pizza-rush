import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  bake,
  BAKE,
  bowlAt,
  expectState,
  FIRST_CHOICE,
  goTo,
  makeDough,
  MODE,
  nextFrame,
  NO,
  PAUSE,
  QUIT,
  readState,
  RESTART,
  RESUME,
  ROLL_AREA,
  skip,
  start,
  startCutting,
  STATION,
  tap,
  TWO_TOMATOES_ONE_CHEESE as order,
  YES,
} from './game';
import { setHidden } from './open';

/** Alles, was sich in der Pause nicht ändern darf. */
const NAMES = [
  'station',
  'cutting',
  'tickets',
  'waiting',
  'flying',
  'toppings',
  'stock',
  'oven',
  'money',
] as const;
const snapshot = (page: Page) => Promise.all(NAMES.map((name) => readState(page, name)));

/** So lange nimmt eine neue Seite des Menüs keinen Tipp an. */
const SETTLE_MS = 450;

async function turnTo(page: Page, button: typeof RESTART | typeof QUIT, name: string) {
  await tap(page, button);
  await expectState(page, 'paused', name);
  await page.waitForTimeout(SETTLE_MS);
}

test('am Tresen öffnet der Knopf das Menü, Ofen und Kunden stehen still', async ({
  page,
}, info) => {
  await start(page, { order });
  await accept(page);
  await bake(page);
  await goTo(page, 'counter');
  await skip(page, 3);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('tresen.png') });
  await tap(page, PAUSE);
  await expectState(page, 'paused', 'menu');
  const before = await snapshot(page);
  await skip(page, 60);
  await page.screenshot({ path: info.outputPath('menue.png') });
  await tap(page, RESUME);
  await expectState(page, 'paused', '');
  await nextFrame(page);
  expect(await snapshot(page)).toEqual(before);
  // Danach läuft es weiter: Nach insgesamt 6 Sekunden ist die Pizza zart.
  await expectState(page, 'oven', '0:1:raw');
  await skip(page, 4);
  await expectState(page, 'oven', '0:1:light');
});

test('beim Belegen bleibt alles liegen, und hinter dem Menü reagiert nichts', async ({ page }) => {
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page, ['tomato']);
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', 'menu');
  const before = await snapshot(page);
  await tap(page, BAKE);
  await tap(page, STATION.counter);
  await page.keyboard.press('1');
  await page.keyboard.press('Space');
  await expectState(page, 'paused', 'menu');
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', '');
  await nextFrame(page);
  expect(await snapshot(page)).toEqual(before);
});

test('was der Spieler gerade zieht, kehrt zurück und kostet nichts', async ({ page }) => {
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
  await nextFrame(page);
  const before = await snapshot(page);
  await page.mouse.move(...(await at(page, bowlAt(FIRST_CHOICE.indexOf('tomato')))));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, ROLL_AREA)), { steps: 3 });
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', 'menu');
  await page.mouse.up();
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', '');
  await nextFrame(page);
  expect(await snapshot(page)).toEqual(before);
});

test('beim Schneiden gibt es keinen Knopf, nur die automatische Pause', async ({ page }, info) => {
  await start(page, { order });
  await startCutting(page);
  await skip(page, 2);
  await tap(page, PAUSE);
  await page.keyboard.press('Escape');
  await nextFrame(page);
  await expectState(page, 'paused', '');
  await expectState(page, 'cutting', 'true');
  await page.screenshot({ path: info.outputPath('schneiden.png') });

  await expectState(page, 'flying', /\w/);
  await setHidden(page, true);
  const before = await snapshot(page);
  await skip(page, 10);
  await setHidden(page, false);
  await expectState(page, 'paused', 'menu');
  expect(await snapshot(page)).toEqual(before);
  await tap(page, RESUME);
  await expectState(page, 'paused', '');
  await expectState(page, 'cutting', 'true');
  // Dieselben Zutaten fliegen weiter.
  const ids = (flying: string) => flying.split(' ').map((entry) => entry.split(':')[0]);
  const [first] = ids(before[NAMES.indexOf('flying')]!);
  expect(ids(await readState(page, 'flying'))).toContain(first);
});

test('ein Wechsel der App in der Pause ändert nichts, ein Tipp auf „Weiter“ genügt', async ({
  page,
}) => {
  await start(page, { order });
  await tap(page, PAUSE);
  await turnTo(page, QUIT, 'quit');
  await setHidden(page, true);
  await setHidden(page, false);
  await expectState(page, 'paused', 'quit');
  await tap(page, NO);
  await expectState(page, 'paused', 'menu');
  await page.waitForTimeout(SETTLE_MS);
  await setHidden(page, true);
  await setHidden(page, false);
  await expectState(page, 'paused', 'menu');
  await tap(page, RESUME);
  await expectState(page, 'paused', '');
});

test('neu starten fragt nach, dann beginnt alles von vorn', async ({ page }, info) => {
  await start(page, { order });
  const stock = await readState(page, 'stock');
  await accept(page);
  await accept(page);
  await bake(page);
  await tap(page, PAUSE);
  await expectState(page, 'paused', 'menu');
  const before = await snapshot(page);

  // Ein Doppeltipp darf nicht gleich „Ja“ treffen.
  await tap(page, RESTART, 2);
  await expectState(page, 'paused', 'restart');
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('neu-starten.png') });
  await tap(page, NO);
  await expectState(page, 'paused', 'menu');
  await page.waitForTimeout(SETTLE_MS);
  await turnTo(page, RESTART, 'restart');
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', 'menu');
  await page.waitForTimeout(SETTLE_MS);
  expect(await snapshot(page)).toEqual(before);

  await turnTo(page, RESTART, 'restart');
  await tap(page, YES);
  await expectState(page, 'paused', '');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'money', '20');
  await expectState(page, 'tickets', '');
  await expectState(page, 'oven', '');
  await expectState(page, 'stock', stock);
  await expectState(page, 'over', '');
  await expectState(page, 'track', 'playing');
  await accept(page);
});

test('beenden führt zum Startbildschirm, von dort beginnt ein neues Spiel', async ({
  page,
}, info) => {
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await tap(page, PAUSE);
  await tap(page, QUIT, 2);
  await expectState(page, 'paused', 'quit');
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('beenden.png') });
  await tap(page, YES);
  await expectState(page, 'scene', 'start');
  await expectState(page, 'paused', '');
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('start.png') });

  // Auf dem Startbildschirm gibt es nichts anzuhalten.
  await setHidden(page, true);
  await setHidden(page, false);
  await page.keyboard.press('Escape');
  await expectState(page, 'paused', '');
  await expectState(page, 'scene', 'start');
  await tap(page, MODE.endless);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'money', '20');
  await expectState(page, 'tickets', '');
  await expectState(page, 'dough', '');
});

test('in der Pause lassen sich Geräusche und Musik umschalten', async ({ page }, info) => {
  await start(page, { order });
  await tap(page, PAUSE);
  await expectState(page, 'track', 'playing');
  for (const [name, x] of [
    ['sound', 118],
    ['music', 274],
  ] as const) {
    await tap(page, [x, 288]);
    await expectState(page, name, 'off');
  }
  await expectState(page, 'track', 'silent');
  await page.screenshot({ path: info.outputPath('aus.png') });
  await tap(page, [274, 288]);
  await expectState(page, 'track', 'playing');
  await expectState(page, 'paused', 'menu');
  await tap(page, RESUME);
  await accept(page);
  // Kein Geräusch beim Annehmen, die Musik läuft weiter.
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds');
  await expectState(page, 'track', 'playing');
});
