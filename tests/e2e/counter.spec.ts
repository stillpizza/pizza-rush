import { expect, test } from '@playwright/test';
import {
  accept,
  ACCEPT,
  bake,
  COLLECT,
  expectState,
  goTo,
  readState,
  skip,
  start,
  takeOut,
  tap,
  TWO_TOMATOES_ONE_CHEESE as order,
} from './game';

test('erst ein Kunde, nach 10 Sekunden zwei, höchstens vier, und keiner geht', async ({
  page,
}, info) => {
  await start(page, { order });
  await expectState(page, 'waiting', '1');
  await expectState(page, 'offer', '0 tomato:2,cheese:1 classic');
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
  await tap(page, ACCEPT);
  await expectState(page, 'tickets', '1:happy 2:happy');
  await expectState(page, 'offer', 'nobody');
  await expectState(page, 'accept', '');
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

test('annehmen und kassieren sind getrennt, alles richtig bringt 13 $', async ({ page }, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'tomato']);
  const spent = Number(await readState(page, 'money'));
  await takeOut(page, 0, 'classic');
  await goTo(page, 'counter');
  await expectState(page, 'bill', '1 | passt | passt | +3 $ | 13 $ kassieren');
  await expectState(page, 'accept', 'Annehmen');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('beides.png') });

  await tap(page, ACCEPT);
  await expectState(page, 'tickets', '1:happy 2:happy');
  await expectState(page, 'bill', /^1 \| passt/);
  await expectState(page, 'money', String(spent));

  await tap(page, COLLECT);
  await expectState(page, 'money', String(spent + 13));
  await expectState(page, 'change', /^\+13\s\$$/);
  await expectState(page, 'tickets', '2:happy');
  await expectState(page, 'bill', 'nothing');
  await tap(page, COLLECT);
  await page.waitForTimeout(100);
  await expectState(page, 'money', String(spent + 13));
});

test('die Rechnung nennt Fehler und die andere Backstufe', async ({ page }, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'bacon', 'cheese']);
  await takeOut(page, 0, 'crisp');
  await goTo(page, 'counter');
  await expectState(
    page,
    'bill',
    '1 | 1 tomato fehlt, 1 cheese zu viel, 1 bacon falsch | Kross statt Klassisch | 0 $ | 4 $ kassieren',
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
  await goTo(page, 'counter');
  await expectState(page, 'bill', /^2 \|/);
  await tap(page, COLLECT);
  await expectState(page, 'bill', /^1 \|/);
  await expectState(page, 'tickets', '1:happy');
});

test('wer wartet, wird ungeduldig und dann verärgert, das Trinkgeld sinkt', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bake(page, ['tomato', 'cheese', 'tomato']);
  await takeOut(page, 0, 'classic');
  await goTo(page, 'counter');
  await expectState(page, 'bill', /\| \+3 \$ \| 13 \$ kassieren$/);
  await skip(page, 85);
  await expectState(page, 'tickets', '1:impatient');
  await expectState(page, 'bill', /\| \+1 \$ \| 11 \$ kassieren$/);
  await skip(page, 45);
  await expectState(page, 'tickets', '1:angry');
  await expectState(page, 'bill', /\| 0 \$ \| 10 \$ kassieren$/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('verärgert.png') });
  expect(await readState(page, 'waiting')).toBe('4');
});
