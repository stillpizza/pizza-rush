import { expect, test, type Page } from '@playwright/test';
import { HINTS } from '../../src/core/hints';
import {
  accept,
  ACCEPT,
  addToppings,
  at,
  BAKE,
  bakeAndTakeOut,
  COLLECT,
  DOUGH_BOX,
  driveTo,
  expectState,
  goTo,
  MODE,
  MORE,
  nextFrame,
  openMap,
  openSettings,
  PACK,
  pack,
  PIZZA,
  POT,
  readState,
  ROLL_AREA,
  scatter,
  SETTING,
  SETTLE_MS,
  skip,
  SLOTS,
  start,
  STATION,
  strokeAtOnce,
  tap,
  THREE_TAPS,
  TWO_TOMATOES_ONE_CHEESE,
} from './game';
import { openGame } from './open';

const BASIL = { ...TWO_TOMATOES_ONE_CHEESE, garnishes: ['basil'] } as const;

/** Danach ist die Hand da, falls es etwas zu zeigen gibt. */
const WAIT = 1.4;

/** Was die Hand zeigt, wenn der Spieler eine Weile nichts tut. */
async function expectHand(page: Page, step: string): Promise<void> {
  await expectState(page, 'hand', '');
  await skip(page, WAIT);
  await expectState(page, 'hand', step);
}

test('die Hand führt am ersten Tag bis zur ersten verkauften Pizza und kommt nie wieder', async ({
  page,
}, info) => {
  const shot = async (name: string) => {
    await skip(page, 0.55);
    await nextFrame(page);
    await page.screenshot({ path: info.outputPath(`${name}.png`) });
  };
  await start(page, { day: '1.1', seen: [] });
  while ((await readState(page, 'waiting')) === '0') await skip(page, 0.5);
  await expectState(page, 'accept', 'Annehmen');
  await skip(page, WAIT);
  await expectState(page, 'hand', 'accept');
  await shot('annehmen');
  await tap(page, ACCEPT);
  await expectHand(page, 'go:prep');
  await shot('zubereiten');
  await goTo(page, 'prep');
  await expectHand(page, 'dough');
  await shot('teig');
  await strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA]]);
  await expectHand(page, 'roll');
  await shot('ausrollen');
  await strokeAtOnce(page, THREE_TAPS);
  await expectHand(page, 'sauce');
  await shot('sauce');
  await strokeAtOnce(page, [[POT, ROLL_AREA]]);
  await expectState(page, 'step', 'toppings');
  for (let i = 0; i < 8; i++) {
    await skip(page, WAIT);
    await expectState(page, 'hand', /^(topping:|bake)/);
    const [step, kind] = (await readState(page, 'hand')).split(':');
    if (step === 'bake') break;
    await shot(`belag-${i}`);
    await addToppings(page, [kind as 'tomato']);
  }
  await expectState(page, 'hand', 'bake');
  await tap(page, BAKE);
  await expectHand(page, 'go:oven');
  await goTo(page, 'oven');
  await skip(page, 2);
  await expectState(page, 'hand', '');
  await skip(page, 4);
  await expectState(page, 'hand', 'takeOut:0');
  await shot('herausholen');
  await tap(page, SLOTS[0]!);
  await expectHand(page, 'go:finish');
  await goTo(page, 'finish');
  await expectHand(page, 'cut:0');
  await shot('schneiden');
  for (let i = 0; i < 4 && (await readState(page, 'marks')) === 'true'; i++) {
    await strokeAtOnce(page, [[PIZZA], [PIZZA]]);
    await nextFrame(page);
  }
  await expectHand(page, 'pack');
  await tap(page, PACK);
  await expectHand(page, 'leave');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, PACK);
  await expectState(page, 'station', 'counter');
  await expectHand(page, 'collect');
  await shot('kassieren');
  await tap(page, COLLECT);
  await skip(page, 3);
  await expectState(page, 'hand', '');

  await openGame(page, () => page.reload());
  await tap(page, MODE.endless);
  await expectState(page, 'accept', 'Annehmen');
  await skip(page, 3);
  await expectState(page, 'hand', '');
});

test('die Hand geht bei jeder Berührung weg und bleibt weg, solange der Finger liegt', async ({
  page,
}, info) => {
  await start(page, { seen: [] });
  await accept(page);
  await goTo(page, 'prep');
  await expectHand(page, 'dough');
  await page.mouse.move(...(await at(page, DOUGH_BOX)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, [150, 380])), { steps: 3 });
  await expectState(page, 'hand', '');
  await skip(page, 3);
  await expectState(page, 'hand', '');
  await page.screenshot({ path: info.outputPath('eigener-zug.png') });
  await page.mouse.move(...(await at(page, ROLL_AREA)), { steps: 3 });
  await page.mouse.up();
  await expectState(page, 'dough', '0');
  await expectHand(page, 'roll');
});

test('ein bestelltes Extra zieht die Hand über die Pizza', async ({ page }, info) => {
  await start(page, { order: BASIL, seen: HINTS });
  await accept(page);
  await bakeAndTakeOut(page);
  await strokeAtOnce(page, [[PIZZA], [PIZZA], [PIZZA], [PIZZA]]);
  await expectHand(page, 'extra:basil');
  await skip(page, 1.2);
  await nextFrame(page);
  await page.screenshot({ path: info.outputPath('extra.png') });
  await scatter(page, 'basil');
  await expectHand(page, 'pack');
});

test('ohne Tutorials keine Hand, nach dem Zurücksetzen wieder', async ({ page }) => {
  await start(page, { day: '1.2', seen: [] });
  await expectState(page, 'accept', 'Annehmen');
  await skip(page, 3);
  await expectState(page, 'hand', '');

  await openGame(page, () => page.reload());
  await openSettings(page);
  await tap(page, SETTING.reset);
  await tap(page, SETTING.endlessHints);
  await tap(page, SETTING.done);
  await expectState(page, 'modes', 'continue new endless');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, MODE.endless);
  await expectState(page, 'accept', 'Annehmen');
  await skip(page, 3);
  await expectState(page, 'hand', '');

  await openGame(page, () => page.reload());
  await openMap(page);
  await driveTo(page, '1.1');
  await expectState(page, 'accept', 'Annehmen');
  await skip(page, WAIT);
  await expectState(page, 'hand', 'accept');
  expect(await readState(page, 'station')).toBe('counter');
  await tap(page, STATION.counter);
  await expectState(page, 'hand', '');
});

test('ein Zurücksetzen in einem anderen Tab macht die laufende Runde nicht rückgängig', async ({
  page,
}) => {
  await start(page, {
    order: TWO_TOMATOES_ONE_CHEESE,
    seen: HINTS.filter((hint) => hint !== 'slicing'),
  });
  const hints = () =>
    page.evaluate(() => (JSON.parse(localStorage.getItem('story')!) as { hints: string[] }).hints);
  await accept(page);
  await bakeAndTakeOut(page);
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await tap(page, COLLECT);
  await expect.poll(hints).toContain('firstSteps');
  // Das macht der andere Tab.
  await page.evaluate(() => {
    const story = JSON.parse(localStorage.getItem('story')!) as object;
    localStorage.setItem('story', JSON.stringify({ ...story, hints: [], resets: 1 }));
  });
  // Mit dem nächsten Hinweis übernimmt diese Runde das Zurücksetzen.
  await goTo(page, 'prep');
  await tap(page, MORE);
  await expectState(page, 'help', /./);
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, [196, 431]);
  await expectState(page, 'help', '');
  await skip(page, 1);
  expect(await hints()).toEqual(['slicing']);
});
