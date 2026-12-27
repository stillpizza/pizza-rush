import { expect, test } from '@playwright/test';
import {
  accept,
  bake,
  BAKE,
  COLLECT,
  expectState,
  goTo,
  makeDough,
  readState,
  sliceNext,
  slice,
  SLOTS,
  start,
  STATION,
  takeOut,
  tap,
  ticketAt,
  TWO_TOMATOES_ONE_CHEESE as order,
  waitForFlying,
} from './game';

test('Nummern laufen weiter, die älteste Bestellung hängt links', async ({ page }) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 3; i++) await accept(page);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+ 3:\w+$/);
  await bake(page);
  await takeOut(page, 0, '(light|classic|crisp)');
  await goTo(page, 'counter');
  await tap(page, COLLECT);
  await expectState(page, 'tickets', /^2:\w+ 3:\w+$/);
  await accept(page);
  await expectState(page, 'tickets', /^2:\w+ 3:\w+ 4:\w+$/);
});

test('nur beim Zubereiten zählt der Zettel mit, der gerade dran ist', async ({ page }, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await accept(page);
  await expectState(page, 'tickets', '1:happy 2:happy');
  await goTo(page, 'prep');
  await expectState(page, 'tickets', '1:happy:tomato:0/2,cheese:0/1 2:happy');
  await makeDough(page);
  await slice(page, ['tomato']);
  await expectState(page, 'tickets', /^1:happy:tomato:1\/2,cheese:0\/1 /);
  await slice(page, ['tomato', 'cheese', 'cheese', 'bacon']);
  await expectState(page, 'tickets', /^1:happy:tomato:2\/2,cheese:2\/1,bacon:1\/0 /);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('zettel.png') });
  await goTo(page, 'oven');
  await expectState(page, 'tickets', '1:happy 2:happy');
  await goTo(page, 'prep');
  await tap(page, BAKE);
  await expectState(page, 'oven', '0:1:raw');
  await expectState(page, 'tickets', /^1:happy 2:happy:\w+:0\/\d,/);
});

test('Details öffnen sich per Tipp, die nächste Berührung schließt sie nur', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await accept(page);
  await bake(page, ['tomato']);
  await goTo(page, 'oven');
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '1 happy tomato:2,cheese:1 classic oven');
  await page.waitForTimeout(200);
  await page.screenshot({ path: info.outputPath('details.png') });
  await tap(page, SLOTS[0]!);
  await expectState(page, 'details', '');
  await page.waitForTimeout(100);
  await expectState(page, 'oven', /^0:1:/);
  await expectState(page, 'note', '');

  // Ein anderer Zettel öffnet sich gleich, derselbe schließt sich.
  await tap(page, ticketAt(1));
  await expectState(page, 'details', /^2 happy .* prep$/);
  await tap(page, ticketAt(0));
  await expectState(page, 'details', /^1 /);
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '');

  await tap(page, ticketAt(1));
  await expectState(page, 'details', /^2 /);
  await tap(page, STATION.prep);
  await expectState(page, 'details', '');
  await expectState(page, 'station', 'prep');
});

test('ein Wisch ab dem Zettel schneidet und öffnet nichts', async ({ page }) => {
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await waitForFlying(page, 'tomato', { swipe: true, from: ticketAt(0) });
  await expect.poll(async () => Number(await readState(page, 'toppings'))).toBeGreaterThan(0);
  await page.waitForTimeout(100);
  await expectState(page, 'details', '');
});

test('nach dem Überladen beginnt dieselbe Bestellung wieder bei 0', async ({ page }, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await slice(page, Array<undefined>(8).fill(undefined));
  await expectState(page, 'lost', '');
  await sliceNext(page);
  await expectState(page, 'lost', 'overloaded');
  await expectState(page, 'dough', '');
  await expectState(page, 'flying', '');
  await page.waitForTimeout(150);
  await page.screenshot({ path: info.outputPath('ueberladen.png') });
  await expectState(page, 'lost', '');
  await expectState(page, 'tickets', '1:happy:tomato:0/2,cheese:0/1');
  await makeDough(page);
  await slice(page, [undefined]);
});

test('ein Boden auf Vorrat gehört der nächsten angenommenen Bestellung', async ({ page }) => {
  await start(page, { order });
  await goTo(page, 'prep');
  await makeDough(page);
  await slice(page, ['tomato']);
  await expectState(page, 'bake', 'off: Erst eine Bestellung annehmen');
  await tap(page, BAKE);
  await page.waitForTimeout(100);
  await expectState(page, 'oven', '');
  await accept(page);
  await goTo(page, 'prep');
  await expectState(page, 'tickets', '1:happy:tomato:1/2,cheese:0/1');
  await expectState(page, 'bake', 'red: In den Ofen');
  await tap(page, BAKE);
  await expectState(page, 'oven', '0:1:raw');
});
