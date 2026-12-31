import { test } from '@playwright/test';
import {
  accept,
  addToppings,
  bake,
  BAKE,
  doubleTap,
  expectState,
  goTo,
  makeDough,
  readState,
  ROLL_AREA,
  skip,
  SLOTS,
  start,
  strokeAtOnce,
  tap,
  takeOut,
  TWO_TOMATOES_ONE_CHEESE as order,
  type Point,
} from './game';

test.describe('In den Ofen', () => {
  test('Knopf und Leertaste bringen nur eine belegte Pizza hinein', async ({ page }) => {
    test.slow();
    await start(page);
    await accept(page);
    await accept(page);
    // Am Tresen bewirkt die Leertaste nichts.
    await page.keyboard.press('Space');
    await goTo(page, 'prep');
    await tap(page, BAKE);
    await makeDough(page);
    await expectState(page, 'bake', 'off: In den Ofen');
    await tap(page, BAKE);
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await expectState(page, 'dough', '3');
    await addToppings(page);
    await expectState(page, 'bake', 'red: In den Ofen');
    await tap(page, BAKE);
    await expectState(page, 'oven', '0:1:raw');
    await expectState(page, 'dough', '');
    await expectState(page, 'toppings', '0');
    await expectState(page, 'station', 'prep');
    await makeDough(page);
    await addToppings(page);
    await page.keyboard.press('Space');
    await expectState(page, 'oven', /^0:1:\w+ 1:2:raw$/);
  });

  test('die belegte Pizza kommt per Doppeltipp hinein, der Teig ohne Belag nicht', async ({
    page,
    hasTouch,
  }) => {
    await start(page);
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await doubleTap(page, ROLL_AREA, hasTouch);
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await addToppings(page);
    await strokeAtOnce(page, [[ROLL_AREA]]);
    await page.waitForTimeout(500);
    await expectState(page, 'oven', '');
    await doubleTap(page, ROLL_AREA, hasTouch);
    await expectState(page, 'oven', '0:1:raw');
  });

  test('die vierte Pizza wartet, bis ein Platz frei ist', async ({ page }, info) => {
    test.slow();
    await start(page);
    for (let i = 0; i < 4; i++) await accept(page);
    for (let i = 0; i < 3; i++) await bake(page);
    await makeDough(page);
    await addToppings(page);
    await expectState(page, 'bake', 'off: Ofen ist voll');
    await tap(page, BAKE);
    await page.waitForTimeout(100);
    await expectState(page, 'toppings', '1');
    await expectState(page, 'oven', /^0:1:\w+ 1:2:\w+ 2:3:\w+$/);
    await goTo(page, 'oven');
    await page.waitForTimeout(200);
    await page.screenshot({ path: info.outputPath('voll.png') });
    await takeOut(page, 1, '(light|classic|crisp)');
    await expectState(page, 'oven', /^0:1:\w+ 2:3:\w+$/);
    await goTo(page, 'prep');
    await tap(page, BAKE);
    await expectState(page, 'oven', /^0:1:\w+ 2:3:\w+ 1:4:raw$/);
  });
});

test.describe('Herausholen', () => {
  test('roh bleibt sie liegen, beim Wunsch leuchtet sie, dann genügt ein Tipp', async ({
    page,
  }, info) => {
    test.slow();
    await start(page, { order });
    await accept(page);
    await bake(page);
    await goTo(page, 'oven');
    await tap(page, SLOTS[0]!);
    await expectState(page, 'note', 'Noch roh');
    await expectState(page, 'oven', '0:1:raw');
    await skip(page, 6);
    await expectState(page, 'lit', '');
    await skip(page, 6);
    await expectState(page, 'oven', '0:1:classic');
    await expectState(page, 'lit', '0');
    await page.waitForTimeout(100);
    await page.screenshot({ path: info.outputPath('wunsch.png') });
    await tap(page, SLOTS[0]!);
    await expectState(page, 'note', 'Genau richtig!');
    await expectState(page, 'oven', '');
    await expectState(page, 'badges', /finish:1/);
    await expectState(page, 'note', '');
  });

  test('zu früh und zu spät, auch über den Tacho', async ({ page }, info) => {
    test.slow();
    const gauge: Point = [234, 386];
    for (const [stage, note] of [
      ['light', 'Etwas früh'],
      ['crisp', 'Etwas spät'],
    ] as const) {
      await start(page, { order });
      await accept(page);
      await bake(page);
      await goTo(page, 'oven');
      await skip(page, stage === 'light' ? 6 : 18);
      await expectState(page, 'oven', `0:1:${stage}`);
      await expectState(page, 'lit', '');
      await expectState(page, 'late', stage === 'crisp' ? '0' : '');
      if (stage === 'crisp') {
        await page.waitForTimeout(600);
        await page.screenshot({ path: info.outputPath('alarm.png') });
      }
      await tap(page, gauge);
      await expectState(page, 'note', note);
      await expectState(page, 'badges', /finish:1/);
    }
  });

  test('der Tacho zeigt gestreift, ab wann sie verbrannt ist, und wird dort rot', async ({
    page,
  }, info) => {
    test.slow();
    await start(page, { order: { ...order, stage: 'light' } });
    await accept(page);
    await bake(page);
    await goTo(page, 'oven');
    await expectState(page, 'dials', /^0:gauge-light@0\.\d+$/);
    // Der Zeiger zählt in Backstufen zu je 6 Sekunden. Bis 23 Sekunden fehlt, was noch nicht vergangen ist.
    const progress = Number((await readState(page, 'dials')).split('@')[1]);
    await skip(page, 23 - progress * 6);
    await expectState(page, 'dials', /^0:gauge-light@3\.[89]\d$/);
    await page.screenshot({ path: info.outputPath('kurz-davor.png') });
    await skip(page, 1);
    await expectState(page, 'dials', /^0:gauge-light-burnt@4\.\d+$/);
    await expectState(page, 'oven', '0:1:burnt');
    await page.screenshot({ path: info.outputPath('verbrannt.png') });
    await skip(page, 6);
    // Die letzten Hundertstel zeichnet der Tacho nicht mehr, man sähe sie nicht.
    await expectState(page, 'dials', /^0:gauge-light-burnt@(4\.9[89]|5\.00)$/);
  });

  test('verbrannt wird sie weggeworfen, und Bestellung 1 ist wieder dran', async ({
    page,
  }, info) => {
    test.slow();
    await start(page, { order });
    await accept(page);
    await accept(page);
    await bake(page);
    await expectState(page, 'tickets', /^1:happy 2:happy:/);
    await goTo(page, 'oven');
    await skip(page, 60);
    await expectState(page, 'oven', '0:1:burnt');
    await expectState(page, 'late', '');
    await page.waitForTimeout(100);
    await page.screenshot({ path: info.outputPath('verbrannt.png') });
    await tap(page, SLOTS[0]!);
    await expectState(page, 'note', 'Verbrannt!');
    await expectState(page, 'oven', '');
    await expectState(page, 'badges', /^orders:\d prep:2$/);
    await goTo(page, 'prep');
    await expectState(page, 'tickets', /^1:happy:tomato:0\/2,cheese:0\/1 2:happy$/);
  });

  test('ein Zug über die Pizza oder ein Tipp daneben holt sie nicht heraus', async ({ page }) => {
    await start(page, { order });
    await accept(page);
    await bake(page);
    await goTo(page, 'oven');
    await skip(page, 6);
    const [x, y] = SLOTS[0]!;
    await strokeAtOnce(page, [[SLOTS[0]!, [x, y - 60]], [SLOTS[1]!], [[330, 440]]]);
    await page.waitForTimeout(100);
    await expectState(page, 'oven', /^0:1:/);
    await expectState(page, 'note', '');
  });
});
