import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  ACCEPT,
  bake,
  bakeAndTakeOut,
  COLLECT,
  COUNTER_LOCK_MS,
  expectState,
  goTo,
  pack,
  readState,
  SIX_PIECES_WITH_BASIL,
  skip,
  start,
  takeOut,
  tap,
  tapAtTimes,
  TWO_TOMATOES_ONE_CHEESE as order,
  WITH_TWO_EXTRAS,
} from './game';

/** Alle Kunden am Tresen: Aussehen, Bestellnummer und Ort. Wer noch nicht bestellt hat, trägt keine. */
const people = async (page: Page) =>
  (await readState(page, 'people')).split(' ').flatMap((entry) => {
    const [, look, number, x] = /^(\d)(?:#(\d+))?@(-?\d+)$/.exec(entry) ?? [];
    return look ? [{ look, number: number ? Number(number) : null, x: Number(x) }] : [];
  });

test('erst ein Kunde, nach 10 Sekunden zwei, höchstens vier, und keiner geht', async ({
  page,
}, info) => {
  await start(page, { order });
  await expectState(page, 'waiting', '1');
  await expectState(page, 'offer', '0 tomato:2,cheese:1 classic 4 -');
  await expectState(page, 'accept', 'Annehmen');
  await expectState(page, 'bill', 'nothing');
  await skip(page, 11);
  await expectState(page, 'waiting', '2');
  await skip(page, 100);
  await expectState(page, 'waiting', '4');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('schlange.png') });
  await skip(page, 60);
  await expectState(page, 'waiting', '4');
  await expectState(page, 'offer', /^0 /);
});

test('annehmen hängt einen Zettel auf, und der Nächste rückt vor', async ({ page }) => {
  await start(page, { order });
  await skip(page, 11);
  await tap(page, ACCEPT);
  await expectState(page, 'tickets', '1:happy');
  await expectState(page, 'waiting', '1');
  await expectState(page, 'offer', /^1 /);
  await page.waitForTimeout(COUNTER_LOCK_MS);
  await tap(page, ACCEPT);
  await expectState(page, 'tickets', '1:happy 2:happy');
  await expectState(page, 'offer', 'nobody');
  await expectState(page, 'accept', '');
});

test('„Annehmen“ doppelt getippt nimmt nur eine Bestellung an, zügig nacheinander beide', async ({
  page,
}) => {
  await start(page, { order });
  await skip(page, 60);
  await expectState(page, 'waiting', '4');
  await tapAtTimes(page, [
    { point: ACCEPT, ms: 0 },
    { point: ACCEPT, ms: 150 },
    { point: ACCEPT, ms: 290 },
  ]);
  await page.waitForTimeout(COUNTER_LOCK_MS);
  await expectState(page, 'waiting', '3');
  await tapAtTimes(page, [
    { point: ACCEPT, ms: 0 },
    { point: ACCEPT, ms: 350 },
  ]);
  await expectState(page, 'waiting', '1');
});

test('Kassieren doppelt getippt bringt eine Pizza, Annehmen direkt davor stört nicht', async ({
  page,
}) => {
  test.slow();
  await start(page, { order });
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page);
  await skip(page, 8);
  await takeOut(page, 0, '(light|classic|crisp)');
  await takeOut(page, 1, '(light|classic|crisp)');
  await pack(page);
  await pack(page);
  await goTo(page, 'counter');
  await expectState(page, 'bill', /^1 \|/);
  await expectState(page, 'accept', 'Annehmen');
  await tapAtTimes(page, [
    { point: ACCEPT, ms: 0 },
    { point: COLLECT, ms: 100 },
    { point: COLLECT, ms: 250 },
  ]);
  await expectState(page, 'tickets', /^2:\w+ 3:\w+$/);
  await expectState(page, 'bill', /^2 \|/);
});

test('bei vier Zetteln ändert ein Tipp nichts', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 4; i++) await accept(page);
  await skip(page, 26);
  await expectState(page, 'accept', 'Erst ausliefern');
  const waiting = await readState(page, 'waiting');
  await tap(page, ACCEPT);
  await page.waitForTimeout(100);
  await expectState(page, 'waiting', waiting);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+ 3:\w+ 4:\w+$/);
});

test('annehmen und kassieren sind getrennt, alles richtig bringt 11 $', async ({ page }, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'tomato']);
  const spent = Number(await readState(page, 'money'));
  await takeOut(page, 0, 'classic');
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await expectState(page, 'bill', '1 | passt | passt | passt | +3 $ | 11 $ kassieren');
  await expectState(page, 'accept', 'Annehmen');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('beides.png') });

  await tap(page, ACCEPT);
  await expectState(page, 'tickets', '1:happy 2:happy');
  await expectState(page, 'bill', /^1 \| passt/);
  await expectState(page, 'money', String(spent));

  const numbers = async () => (await people(page)).map(({ number }) => number);
  expect(await numbers()).toEqual(expect.arrayContaining([1, 2]));
  await tap(page, COLLECT);
  await expect.poll(numbers).not.toContain(1);
  expect(await numbers()).toContain(2);
  await expectState(page, 'money', String(spent + 11));
  await expectState(page, 'change', /^\+11\s\$$/);
  await expectState(page, 'tickets', '2:happy');
  await expectState(page, 'bill', 'nothing');
  await tap(page, COLLECT);
  await page.waitForTimeout(100);
  await expectState(page, 'money', String(spent + 11));
});

test('die Rechnung zeigt nur, dass Belag, Backen und Schnitt nicht passen', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'bacon', 'cheese']);
  await takeOut(page, 0, 'crisp');
  await pack(page, { cuts: 1 });
  await goTo(page, 'counter');
  await expectState(
    page,
    'bill',
    '1 | passt nicht | passt nicht | passt nicht | 0 $ | 0 $ kassieren',
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('fehler.png') });
});

test('von zwei Pizzen kommt die ältere zuerst, danach die andere', async ({ page }) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page);
  await skip(page, 6);
  // Pizza 2 verlässt den Ofen zuerst und steht deshalb länger bereit.
  await takeOut(page, 1, '(light|classic|crisp)');
  await takeOut(page, 0, '(light|classic|crisp)');
  await pack(page);
  await pack(page);
  await goTo(page, 'counter');
  await expectState(page, 'bill', /^2 \|/);
  await tap(page, COLLECT);
  await expectState(page, 'bill', /^1 \|/);
  await expectState(page, 'tickets', '1:happy');
});

test('wer zu lange wartet, zahlt weniger, und das steht auf der Rechnung', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'tomato']);
  await takeOut(page, 0, 'classic');
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await expectState(page, 'bill', /\| \+3 \$ \| 11 \$ kassieren$/);
  await skip(page, 85);
  await expectState(page, 'tickets', '1:impatient');
  await expectState(page, 'bill', /\| passt \| zu lang \| \+1 \$ \| 7 \$ kassieren$/);
  await skip(page, 45);
  await expectState(page, 'tickets', '1:angry');
  await expectState(page, 'bill', /\| zu lang \| \+1 \$ \| 7 \$ kassieren$/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('verärgert.png') });
  expect(await readState(page, 'waiting')).toBe('4');
});

test('nach dem Annehmen geht derselbe Kunde nach rechts und trägt seine Nummer', async ({
  page,
}) => {
  await start(page, { order });
  const [first] = await people(page);
  expect(first).toMatchObject({ number: null, x: 50 });
  await accept(page);
  await expect.poll(() => people(page)).toEqual([{ look: first!.look, number: 1, x: 343 }]);

  // Auch wer sofort woanders hingeht, findet den nächsten Kunden später rechts.
  await skip(page, 11);
  await tap(page, ACCEPT);
  await goTo(page, 'oven');
  await skip(page, 2);
  await goTo(page, 'counter');
  await expect
    .poll(() => people(page))
    .toMatchObject([
      { number: 1, x: 343 },
      { number: 2, x: 289 },
    ]);
});

test('acht Kunden passen an den Tresen, und keiner sieht aus wie ein anderer', async ({
  page,
}, info) => {
  await start(page);
  for (let i = 0; i < 4; i++) await accept(page);
  await skip(page, 110);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('voll.png') });
  const all = await people(page);
  expect(all.map(({ number }) => number)).toEqual([null, null, null, null, 1, 2, 3, 4]);
  expect(new Set(all.map(({ look }) => look)).size).toBe(8);
  // In der Mitte bleibt eine Lücke.
  expect(Math.max(...all.slice(0, 4).map(({ x }) => x))).toBeLessThan(170);
  expect(Math.min(...all.slice(4).map(({ x }) => x))).toBeGreaterThan(220);
});

test('wessen Pizza bereitsteht, der kommt nach vorne', async ({ page }) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page);
  await skip(page, 6);
  await takeOut(page, 1, '(light|classic|crisp)');
  await pack(page);
  await goTo(page, 'counter');
  const waiting = async () => (await people(page)).filter(({ number }) => number !== null);
  await expect.poll(waiting).toMatchObject([
    { number: 2, x: 343 },
    { number: 1, x: 289 },
  ]);
});

test('das Feld „Bestellen“ zeigt beide Extras', async ({ page }, info) => {
  await start(page, {
    order: WITH_TWO_EXTRAS,
    extras: ['garlic-oil', 'chili-oil', 'rocket'],
  });
  await expectState(page, 'offer', '0 tomato:2,cheese:1 classic 6 rocket+garlic-oil');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('zwei-extras.png') });
});

test('mit Extra zahlt der Kunde 12 $, ein falsches zählt zum Belag', async ({ page }, info) => {
  test.slow();
  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await expectState(page, 'offer', '0 tomato:2,cheese:1 classic 6 basil');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('wunsch.png') });
  await accept(page);
  await bakeAndTakeOut(page);
  await pack(page, { cuts: 3, garnishes: ['basil'] });
  await goTo(page, 'counter');
  await expectState(page, 'bill', '1 | passt | passt | passt | +3 $ | 12 $ kassieren');

  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await accept(page);
  await bakeAndTakeOut(page);
  await pack(page, { garnishes: ['rocket'] });
  await goTo(page, 'counter');
  await expectState(page, 'bill', '1 | passt nicht | passt | passt nicht | 0 $ | 3 $ kassieren');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('extra-falsch.png') });
});

test('auch wenn gar nichts passt, steht alles auf der Rechnung', async ({ page }, info) => {
  test.slow();
  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'bacon', 'cheese']);
  await takeOut(page, 0, 'crisp');
  await pack(page, { cuts: 2, garnishes: ['rocket'] });
  await goTo(page, 'counter');
  await skip(page, 90);
  await expectState(
    page,
    'bill',
    '1 | passt nicht | passt nicht | passt nicht | zu lang | 0 $ | 0 $ kassieren',
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('alles-falsch.png') });
});
