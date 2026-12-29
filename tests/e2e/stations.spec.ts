import { test } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  bake,
  expectState,
  goTo,
  makeDough,
  pack,
  readState,
  skip,
  start,
  STATION,
  tap,
  takeOut,
  TWO_TOMATOES_ONE_CHEESE,
  MODE,
} from './game';
import { openGame } from './open';

test('neben den Knöpfen beginnt kein Spiel, „Endloses Spiel“ beginnt am Tresen', async ({
  page,
}, info) => {
  await openGame(page);
  await tap(page, [190, 300]);
  await page.waitForTimeout(300);
  await expectState(page, 'scene', 'start');
  await page.screenshot({ path: info.outputPath('start.png') });
  await tap(page, MODE.endless);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'mode', 'endless');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'waiting', '1');
  await expectState(page, 'tickets', '');
  await expectState(page, 'oven', '');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('tresen.png') });
});

test('ein Knopf wechselt schon beim Aufsetzen, die Tasten 1 bis 4 auch', async ({ page }) => {
  await start(page);
  await page.mouse.move(...(await at(page, STATION.oven)));
  await page.mouse.down();
  await expectState(page, 'station', 'oven');
  await page.mouse.up();
  for (const [key, station] of [
    ['2', 'prep'],
    ['3', 'oven'],
    ['4', 'finish'],
    ['1', 'counter'],
  ] as const) {
    await page.keyboard.press(key);
    await expectState(page, 'station', station);
  }
});

test('ein Klick neben dem Spielfeld wechselt und greift nichts', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Auf dem Handy gibt es keinen Rand.');
  await start(page);
  await goTo(page, 'oven');
  await tap(page, [-100, 610]);
  await page.waitForTimeout(100);
  await expectState(page, 'station', 'oven');
  // Auf Höhe der Teigballenbox.
  await goTo(page, 'prep');
  await tap(page, [-100, 424], 2);
  await page.waitForTimeout(200);
  await expectState(page, 'dough', '');
});

test('auf den anderen Stationen backt die Pizza weiter, Vorrat und Teig warten', async ({
  page,
}) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
  await accept(page);
  await accept(page);
  await bake(page);
  await makeDough(page);
  await addToppings(page);
  const signs = await readState(page, 'signs');
  const choice = await readState(page, 'choice');
  await goTo(page, 'counter');
  await skip(page, 6);
  await expectState(page, 'oven', '0:1:light');
  await goTo(page, 'oven');
  await goTo(page, 'prep');
  await expectState(page, 'flying', '');
  await expectState(page, 'step', 'toppings', 100);
  await expectState(page, 'choice', choice);
  await expectState(page, 'signs', signs);
  await expectState(page, 'dough', '3');
  await expectState(page, 'sauce', 'true');
  await expectState(page, 'toppings', '1');
});

test('die Zahlen an den Knöpfen zeigen, wo etwas wartet', async ({ page }, info) => {
  test.slow();
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
  await expectState(page, 'badges', 'orders:1');
  for (let i = 0; i < 3; i++) await accept(page);
  await expectState(page, 'badges', /^(orders:\d )?prep:3$/);
  await bake(page);
  await expectState(page, 'badges', /^(orders:\d )?prep:2 oven:1$/);
  await goTo(page, 'counter');
  await skip(page, 12);
  await expectState(page, 'badges', /^(orders:\d )?prep:2 oven:1 go$/);
  await skip(page, 6);
  await expectState(page, 'badges', /^(orders:\d )?prep:2 oven:1 late$/);
  await page.waitForTimeout(100);
  await page.screenshot({ path: info.outputPath('alarm.png') });
  await takeOut(page, 0, 'crisp');
  await expectState(page, 'badges', /^(orders:\d )?prep:2 finish:1$/);
  await pack(page);
  await expectState(page, 'badges', /^(orders:\d )?pickups:1 prep:2$/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('zahlen.png') });
});
