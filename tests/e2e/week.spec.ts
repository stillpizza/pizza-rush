import { expect, test } from '@playwright/test';
import {
  accept,
  addToppings,
  BAKE,
  bake,
  bakeAndTakeOut,
  bowlAt,
  COLLECT,
  DONE,
  expectState,
  goTo,
  makeDough,
  MORE,
  nextFrame,
  pack,
  readState,
  readStock,
  skip,
  SLOTS,
  start,
  tap,
  ticketAt,
  TWO_TOMATOES_ONE_CHEESE,
} from './game';

test('Montag: ohne „Mehr Zutaten“ und Extras, die Schalen bleiben voll, Kunden kommen einzeln', async ({
  page,
}, info) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1' });
  await skip(page, 60);
  await expectState(page, 'waiting', '1');
  await expectState(page, 'offer', '0 tomato:2,cheese:1 - 4 -');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('ohne-backstufe.png') });
  await accept(page);
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '1 happy tomato:2,cheese:1 - 4 - prep');
  await page.screenshot({ path: info.outputPath('zettel.png') });
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '');
  await goTo(page, 'prep');
  await expectState(page, 'more', '');
  await makeDough(page);
  await addToppings(page, ['tomato', 'tomato', 'cheese']);
  await expectState(page, 'signs', '8 8 8 8');
  await page.screenshot({ path: info.outputPath('schalen.png') });
  // Dort steht an den anderen Tagen „Mehr Zutaten“, und auch eine Schale führt nicht zum Schneiden.
  await tap(page, MORE);
  await tap(page, bowlAt(0));
  await nextFrame(page);
  await expectState(page, 'cutting', 'false');
  await tap(page, BAKE);
  await expectState(page, 'oven', /^0:1:raw$/);
  await goTo(page, 'oven');
  await page.waitForTimeout(300);
  await expectState(page, 'dials', /^0:gauge-any@/);
  await page.screenshot({ path: info.outputPath('tacho.png') });
  // Schon zart ist gut genug.
  await skip(page, 6);
  await expectState(page, 'oven', /^0:1:light$/);
  await expectState(page, 'lit', '0');
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath('gut.png') });
  await tap(page, SLOTS[0]!);
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'on');
  await expectState(page, 'extras', '');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('fertig.png') });
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await skip(page, 10);
  await expectState(page, 'offer', 'nobody');
  await tap(page, COLLECT);
  await expectState(page, 'tickets', '');
  await skip(page, 2);
  await expectState(page, 'waiting', '0');
  await skip(page, 1.1);
  await expectState(page, 'waiting', '1');
  await expectState(page, 'offer', /^1 \S+ - 4 -$/);
});

test('Dienstag: die erste Pizza führt zum Schneiden, Extras gibt es noch nicht', async ({
  page,
}, info) => {
  await start(page, {
    order: {
      ...TWO_TOMATOES_ONE_CHEESE,
      items: [
        { kind: 'onion', count: 1 },
        { kind: 'cheese', count: 1 },
      ],
      pieces: 6,
    },
    day: '1.2',
  });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
  await expectState(page, 'more', 'yellow');
  expect(await readStock(page)).toMatchObject({ onion: '0', pepper: '0', bacon: '0', cheese: '1' });
  await page.screenshot({ path: info.outputPath('vorrat.png') });
  const choice = (await readState(page, 'choice')).split(' ');
  await tap(page, bowlAt(choice.indexOf('onion')));
  await expectState(page, 'cutting', 'true');
  await tap(page, DONE);
  await expectState(page, 'cutting', 'false');
  await page.waitForTimeout(450);

  await addToppings(page, ['cheese']);
  await tap(page, BAKE);
  await goTo(page, 'oven');
  await skip(page, 12);
  await tap(page, SLOTS[0]!);
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'on');
  await expectState(page, 'extras', '');
});

test('Mittwoch: zu jeder Pizza stehen Basilikum, Rucola und Parmesan bereit', async ({
  page,
}, info) => {
  await start(page, { order: { ...TWO_TOMATOES_ONE_CHEESE, garnishes: ['basil'] }, day: '1.3' });
  await accept(page);
  await bakeAndTakeOut(page);
  const extras = (await readState(page, 'extras')).split(' ');
  expect(extras.sort()).toEqual(['basil', 'parmesan', 'rocket']);
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('extras.png') });
});

test('Donnerstag: der erste Kunde will Neues und kross, Mais und Oliven sind vorrätig', async ({
  page,
}, info) => {
  await start(page, { day: '1.4' });
  await expectState(page, 'offer', /^0 \S*(corn|olive):\S* crisp /);
  await expectState(page, 'stock', /broccoli:0 corn:3 olive:3 eggplant:0 mozzarella:0$/);
  await skip(page, 45);
  await expectState(page, 'waiting', '3');
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath('gruppe.png') });
  await accept(page);
  await bake(page, 1);
  const choice = (await readState(page, 'choice')).split(' ');
  for (const kind of ['broccoli', 'eggplant', 'mozzarella']) expect(choice).not.toContain(kind);
});
