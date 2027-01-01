import { expect, test, type Page } from '@playwright/test';
import type { Garnish, Ingredient } from '../../src/core/ingredients';
import {
  accept,
  addToppings,
  at,
  bake,
  COLLECT,
  DONE,
  expectState,
  FIRST_CHOICE,
  goTo,
  makeDough,
  MODE,
  STATION,
  nextFrame,
  openMap,
  pack,
  PAUSE,
  readState,
  readStock,
  RESTART,
  skip,
  sliceNext,
  SLOTS,
  start,
  startCutting,
  takeOut,
  tap,
  times,
  TWO_TOMATOES_ONE_CHEESE as order,
  YES,
} from './game';
import { openGame, setHidden } from './open';

/** Rechts steht nach einem geschafften Tag „Zur Karte“, sonst „Noch einmal“. */
const OTHER = [118, 588] as const;
const MAIN = [275, 588] as const;
/** So lange reagiert der Tagesabschluss auf nichts. */
const LOCK_MS = 1100;

/** Was am Tresen vorne bestellt wird. */
async function readOffer(page: Page) {
  const [, items, stage, pieces, garnishes] = (await readState(page, 'offer')).split(' ');
  return {
    kinds: items!.split(',').flatMap((item) => {
      const [kind, count] = item.split(':');
      return times(kind as Ingredient, Number(count));
    }),
    // Ohne Wunsch ist jede Stufe recht, auch die erste.
    stage: stage === '-' ? 'light' : stage!,
    cuts: Number(pieces) / 2,
    garnishes: (garnishes === '-' ? [] : garnishes!.split('+')) as Garnish[],
  };
}

/** Füllt den Vorrat auf, bis er für diese Pizza reicht. */
async function restock(page: Page, kinds: readonly Ingredient[]): Promise<void> {
  const missing = async () => {
    const stock = await readStock(page);
    return kinds.find((kind) => Number(stock[kind]) < kinds.filter((k) => k === kind).length);
  };
  if (!(await missing())) return;
  await startCutting(page);
  for (let kind = await missing(); kind; kind = await missing()) {
    await sliceNext(page, kind);
    await nextFrame(page);
  }
  await tap(page, DONE);
  await expectState(page, 'cutting', 'false');
  // Ein zweiter Tipp gleich danach gälte als Doppeltipp.
  await page.waitForTimeout(450);
}

/** Bedient den nächsten Kunden ohne Fehler, bis er bezahlt. */
async function serve(page: Page): Promise<void> {
  await goTo(page, 'counter');
  while ((await readState(page, 'waiting')) === '0') await skip(page, 2);
  await nextFrame(page);
  const { kinds, stage, cuts, garnishes } = await readOffer(page);
  await accept(page);
  await restock(page, kinds);
  await bake(page, kinds);
  await takeOut(page, 0, stage);
  await pack(page, { cuts, garnishes });
  await goTo(page, 'counter');
  await expectState(page, 'bill', /kassieren$/);
  await tap(page, COLLECT);
}

test('ein perfekter Montag endet nach vier Kunden mit drei Sternen', async ({
  page,
  isMobile,
}, info) => {
  test.skip(isMobile, 'Dauert lange und hängt nicht vom Gerät ab.');
  test.setTimeout(240_000);
  await start(page, { order, day: '1.1' });
  await expectState(page, 'mode', '1.1');
  await expectState(page, 'money', '20');
  await expectState(page, 'waiting', '1');
  await expectState(page, 'tickets', '');
  for (let i = 0; i < 4; i++) {
    await expectState(page, 'receipt', '');
    await serve(page);
  }
  // Erst ist der letzte Betrag zu sehen und die Musik klingt aus, dann kommt der Tagesabschluss.
  await expectState(page, 'change', /^\+\d+\s\$$/);
  expect(await readState(page, 'receipt')).toBe('');
  await expectState(
    page,
    'receipt',
    /^Tag 1\.1 · Montag \| Dauer: \d+ Min\. \| 4 × perfekt \| 0 × mit Fehlern \| 0 × verbrannt \| 0 × verpasst \|/,
    3000,
  );
  const day = await readState(page, 'receipt');
  expect(day).toMatch(/Davon Trinkgeld: 12\s\$/);
  expect(day).toMatch(/Gewinn: 24 \$ \| 3 ★ \| \[Voller Erfolg!\]$/);
  // Erst der Bon, dann drei Sterne und der Stempel.
  await expectState(page, 'landing', '5');
  await expectState(page, 'money', '44');
  await expectState(page, 'track', 'silent');
  await expectState(page, 'sounds', /^(?!.*over.*over).* over$/);
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('drei-sterne.png') });

  // Auf der Karte stehen die Sterne, der nächste Tag ist offen, und die Musik beginnt von vorn.
  await page.waitForTimeout(LOCK_MS);
  await tap(page, MAIN);
  await expectState(page, 'scene', 'map');
  await expectState(page, 'days', /^1\.1:3 1\.2:next 1\.3:closed /);
  await expectState(page, 'truck', '1.1');
  await expectState(page, 'track', 'playing');
  await openGame(page, () => page.reload());
  await openMap(page);
  await expectState(page, 'days', /^1\.1:3 1\.2:next 1\.3:closed /);
});

test('verpasste Kunden zählen mit, danach geht es noch einmal oder zur Karte', async ({
  page,
}, info) => {
  test.slow();
  await start(page, { order: { ...order, garnishes: ['oregano'] }, day: '1.5' });
  await skip(page, 240);
  await expectState(page, 'waiting', '4');
  for (let i = 0; i < 4; i++) {
    await expectState(page, 'receipt', '');
    await serve(page);
  }
  // Alle vier haben zu lange gewartet.
  await expectState(
    page,
    'receipt',
    /^Tag 1\.5 · Freitag \| Dauer: \d+ Min\. \| 0 × perfekt \| 4 × mit Fehlern \| 0 × verbrannt \| 4 × verpasst \| .* \| 0 ★ \| Noch \d+ \$ bis zum ersten Stern \| \[Nicht geschafft\]$/,
  );
  // Zu früh, dann daneben getippt.
  await tap(page, MAIN);
  await page.waitForTimeout(LOCK_MS);
  await tap(page, [196, 300]);
  await page.keyboard.press('Space');
  await page.keyboard.press('Escape');
  await setHidden(page, true);
  await setHidden(page, false);
  await nextFrame(page);
  await expectState(page, 'receipt', /Nicht geschafft/);
  await expectState(page, 'paused', '');
  await page.screenshot({ path: info.outputPath('verpasst.png') });

  // Der zweite Tipp eines Doppeltipps trifft im neuen Tag keinen Knopf.
  await tap(page, MAIN, 2);
  await expectState(page, 'receipt', '');
  await expectState(page, 'mode', '1.5');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'money', '20');
  await expectState(page, 'waiting', '1');
  await expectState(page, 'tickets', '');
  await expectState(page, 'track', 'playing');
});

test('pleite endet der Tag ohne Stern, und es geht zur Karte', async ({ page }, info) => {
  test.slow();
  await start(page, {
    order: { ...order, garnishes: ['basil'] },
    choice: FIRST_CHOICE,
    day: '1.3',
  });
  await accept(page);
  await accept(page);
  await bake(page, [...times('tomato', 3), ...times('cheese', 3), 'bacon', 'bacon']);
  await bake(page, 7);
  await expectState(page, 'money', '1');
  await goTo(page, 'oven');
  await skip(page, 30);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Verbrannt!');
  await tap(page, SLOTS[1]!);
  await expectState(
    page,
    'receipt',
    /^Tag 1\.3 · Mittwoch \| .* 2 × verbrannt \| .* \| Eingenommen: 0 \$ .* Ausgegeben: −19 \$ \| Gewinn: −19 \$ \| 0 ★ \| Noch 31 \$ bis zum ersten Stern \| \[Nicht geschafft\]$/,
  );
  await page.waitForTimeout(LOCK_MS);
  await page.screenshot({ path: info.outputPath('pleite.png') });
  await tap(page, OTHER);
  await expectState(page, 'scene', 'map');
  await expectState(page, 'days', /^1\.1:1 1\.2:1 1\.3:next 1\.4:closed /);
});

test('neu starten beginnt denselben Tag von vorn', async ({ page }) => {
  await start(page, { day: '1.2' });
  await expectState(page, 'mode', '1.2');
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page);
  await tap(page, PAUSE);
  await tap(page, RESTART);
  await expectState(page, 'paused', 'restart');
  await page.waitForTimeout(450);
  await tap(page, YES);
  await expectState(page, 'paused', '');
  await expectState(page, 'mode', '1.2');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'money', '20');
  await expectState(page, 'tickets', '');
  await expectState(page, 'receipt', '');
});

test('ein Doppeltipp auf „Endloses Spiel“ wechselt nicht gleich die Station', async ({ page }) => {
  await openGame(page);
  // Unter dieser Stelle des Knopfs liegt im Spiel die Station Ofen.
  const [x, y] = await at(page, [STATION.oven[0], MODE.endless[1]]);
  await page.mouse.dblclick(x, y);
  await expectState(page, 'mode', 'endless');
  await expectState(page, 'station', 'counter');
  await page.waitForTimeout(300);
  await expectState(page, 'station', 'counter');
  await expectState(page, 'tickets', '');
});
