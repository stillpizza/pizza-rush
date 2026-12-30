import { expect, test, type Page } from '@playwright/test';
import type { Order } from '../../src/core/order';
import {
  accept,
  addToppings,
  bake,
  bakeAndTakeOut,
  BAKE,
  expectState,
  goTo,
  driveTo,
  makeDough,
  MODE,
  nextFrame,
  PACK,
  openMap,
  pack,
  readState,
  SETTLE_MS,
  skip,
  SLOTS,
  start,
  startCutting,
  STATION,
  tap,
  TWO_TOMATOES_ONE_CHEESE,
  waitForFlying,
  WITH_TWO_EXTRAS,
} from './game';
import { openGame, setHidden } from './open';

const OK = [196, 431] as const;
const BASIL: Order = { ...TWO_TOMATOES_ONE_CHEESE, garnishes: ['basil'] };
const ONION: Order = {
  ...TWO_TOMATOES_ONE_CHEESE,
  items: [
    { kind: 'onion', count: 1 },
    { kind: 'cheese', count: 1 },
  ],
  pieces: 6,
};

const CUTTING =
  /^Noch nicht geschnitten \| Der Kunde möchte 4 Stücke\. Wische quer über die Pizza oder tippe sie doppelt an\.$/;
const EXTRAS = /^Da fehlt noch etwas \| Basilikum \| Der Kunde hat ein Extra bestellt\. /;

/** Wartet, bis „OK“ reagiert, und liest den Hinweis. */
async function confirm(page: Page): Promise<void> {
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, OK);
  await expectState(page, 'help', '');
}

const savedHints = (page: Page) =>
  page.evaluate(() => (JSON.parse(localStorage.getItem('story')!) as { hints: string[] }).hints);

test('Montag: der Hinweis zum Schneiden hält alles an und kommt nur einmal', async ({
  page,
}, info) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1', seen: [] });
  await accept(page);
  await bakeAndTakeOut(page, ['tomato', 'cheese', 'tomato'], 'light');
  await expectState(page, 'help', '');
  await tap(page, PACK);
  await expectState(page, 'help', CUTTING);
  const board = await readState(page, 'board');
  // Zu früh für „OK“, das wäre noch der Doppeltipp.
  await tap(page, OK);
  await expectState(page, 'help', CUTTING);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('schneiden.png') });

  // Daneben, andere Tasten, ein Blick in eine andere App und viel Zeit ändern nichts.
  await tap(page, PACK);
  await tap(page, STATION.counter);
  await page.keyboard.press('1');
  await page.keyboard.press('Escape');
  await setHidden(page, true);
  await setHidden(page, false);
  await skip(page, 60);
  await expectState(page, 'help', CUTTING);
  await expectState(page, 'paused', '');
  await tap(page, OK);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'station', 'finish');
  await expectState(page, 'board', board);
  await expectState(page, 'tickets', /happy/);
  expect(await savedHints(page)).toEqual(['cutting']);

  // Jetzt geht es auch ungeschnitten.
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, PACK);
  await expectState(page, 'board', '');
  await expectState(page, 'help', '');
  await expectState(page, 'pack', 'collect');
});

test('die Leertaste schließt einen Hinweis, aber nicht sofort', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Ohne Tastatur.');
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1', seen: [] });
  await accept(page);
  await bakeAndTakeOut(page, ['tomato', 'cheese', 'tomato'], 'light');
  await page.keyboard.press('Space');
  await expectState(page, 'help', CUTTING);
  await page.keyboard.press('Space');
  await expectState(page, 'help', CUTTING);
  await page.waitForTimeout(SETTLE_MS);
  await page.keyboard.press('Space');
  await expectState(page, 'help', '');
  await expectState(page, 'pack', 'on');
  await page.keyboard.press('Space');
  await expectState(page, 'pack', 'collect');
});

test('Dienstag: der erste Schimmel hält an, bevor er zu treffen ist', async ({ page }, info) => {
  await start(page, { order: ONION, day: '1.2', mold: true, seen: ['cutting'] });
  await accept(page);
  await startCutting(page);
  // Ein Finger wischt gerade.
  await page.mouse.move(20, 300);
  await page.mouse.down();
  for (let i = 0; i < 40 && !(await readState(page, 'help')); i++) await skip(page, 0.25);
  await expectState(
    page,
    'help',
    'Achtung, Schimmel! | Nicht treffen! Sonst verlierst du von jeder Zutat eine Portion.',
  );
  const { stock, flying } = await page.evaluate(() => ({
    stock: document.documentElement.dataset.stock!,
    flying: document.documentElement.dataset.flying!,
  }));
  expect(flying).toMatch(/:mold:/);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('schimmel.png') });
  await page.mouse.move(380, 320, { steps: 5 });
  await page.mouse.up();
  await expectState(page, 'help', /Schimmel/);
  await tap(page, OK);
  await expectState(page, 'help', '');
  await expectState(page, 'stock', stock);
  await expectState(page, 'cutting', 'true');
  // Er fliegt weiter.
  await waitForFlying(page, 'mold');
  expect(await savedHints(page)).toEqual(['cutting', 'mold']);
});

test('Mittwoch: vergessene Extras blinken nach dem Hinweis', async ({ page }, info) => {
  await start(page, { order: BASIL, day: '1.3', seen: ['mold'] });
  await accept(page);
  await bakeAndTakeOut(page, ['tomato', 'cheese', 'tomato'], 'light');
  // Alles vergessen: erst das Schneiden, beim nächsten Mal die Extras.
  await tap(page, PACK);
  await expectState(page, 'help', CUTTING);
  await confirm(page);
  await expectState(page, 'blinks', '');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, PACK);
  await expectState(page, 'help', EXTRAS);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('extras.png') });
  await tap(page, OK);
  await expectState(page, 'blinks', 'basil');
  await page.waitForTimeout(150);
  await page.screenshot({ path: info.outputPath('blinken.png') });
  await skip(page, 2.1);
  await expectState(page, 'blinks', '');
  await expectState(page, 'pack', 'on');
  await pack(page, { cuts: 2, garnishes: ['basil'] });
  await expectState(page, 'pack', 'collect');
});

test('Donnerstag: der Hinweis zur Bräunung kommt erst am Ofen', async ({ page }, info) => {
  await start(page, { day: '1.4', seen: ['mold', 'cutting', 'extras'] });
  await accept(page);
  await bake(page);
  await expectState(page, 'help', '');
  await tap(page, STATION.oven);
  await expectState(
    page,
    'help',
    /^Bräunung nach Wunsch \| Zart, Klassisch, Kross \| Was der Kunde möchte, ist auf dem Tacho grün\. /,
  );
  await skip(page, 60);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('braeunung.png') });
  // „OK“ liegt über der ersten Pizza, ein Doppeltipp holt sie nicht heraus.
  await tap(page, OK, 2);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'oven', /^0:1:raw$/);
  await expectState(page, 'note', '');
  await goTo(page, 'prep');
  await goTo(page, 'oven');
  await nextFrame(page);
  await expectState(page, 'help', '');
});

test('fehlt nur ein Teil, ist die Pizza sofort eingepackt', async ({ page }) => {
  await start(page, { order: WITH_TWO_EXTRAS, day: '1.5', seen: ['baking'] });
  await accept(page);
  await bakeAndTakeOut(page);
  await pack(page, { cuts: 1, garnishes: ['rocket'] });
  await expectState(page, 'pack', 'collect');
  await expectState(page, 'help', '');
});

test('im endlosen Spiel gibt es keine Hinweise', async ({ page }) => {
  await start(page, { order: BASIL, mold: true });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page);
  await tap(page, BAKE);
  await goTo(page, 'oven');
  await nextFrame(page);
  await expectState(page, 'help', '');
  await skip(page, 12);
  await tap(page, SLOTS[0]!);
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'on');
  await tap(page, PACK);
  await expectState(page, 'pack', 'collect');
  await startCutting(page);
  await waitForFlying(page, 'mold');
  await expectState(page, 'help', '');
});

test('ein neues Spiel fragt nach und bringt Hinweise und Karte wie beim ersten Mal', async ({
  page,
}, info) => {
  await start(page, { order: BASIL, day: '1.3' });
  await openGame(page, () => page.reload());
  await expectState(page, 'modes', 'continue new endless');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('fortsetzen.png') });
  // Doppelt, daneben und die Leertaste: Es bleibt bei der Rückfrage.
  await tap(page, MODE.new, 2);
  await expectState(page, 'modes', 'question');
  await tap(page, MODE.endless);
  await tap(page, [104, 613]);
  await page.keyboard.press('Space');
  await expectState(page, 'modes', 'question');
  await expectState(page, 'sound', 'on');
  await page.screenshot({ path: info.outputPath('rueckfrage.png') });
  await tap(page, [196, 428]);
  await expectState(page, 'modes', 'continue new endless');
  await tap(page, MODE.new);
  await page.keyboard.press('Escape');
  await expectState(page, 'modes', 'continue new endless');
  expect(await savedHints(page)).toHaveLength(4);

  await tap(page, MODE.new);
  await tap(page, [196, 358]);
  await expectState(page, 'scene', 'map');
  await expectState(page, 'total', '0/21');
  await expectState(page, 'days', /^1\.1:next 1\.2:closed /);
  await expectState(page, 'truck', '1.1');
  expect(await savedHints(page)).toEqual([]);
  await openGame(page, () => page.reload());
  await expectState(page, 'modes', 'new endless');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('neu.png') });
});

test('die Leertaste setzt die Story fort', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Ohne Tastatur.');
  await start(page, { day: '1.2' });
  await openGame(page, () => page.reload());
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'map');
  await expectState(page, 'days', /^1\.1:1 1\.2:next /);
});

test('Sterne aus einem anderen Tab gehen nicht ohne Rückfrage verloren', async ({ page }) => {
  await openGame(page);
  await expectState(page, 'modes', 'new endless');
  await page.evaluate(() =>
    localStorage.setItem('story', JSON.stringify({ stars: { '1.1': 2 }, current: '1.1' })),
  );
  await tap(page, MODE.new);
  await expectState(page, 'modes', 'question');
  await tap(page, [196, 428]);
  await expectState(page, 'modes', 'continue new endless');
  await tap(page, MODE.continue);
  await expectState(page, 'days', /^1\.1:2 1\.2:next /);
});

test('ein alter Tab bringt nach einem neuen Spiel keine Sterne zurück', async ({ page }) => {
  await start(page, { day: '1.2' });
  await openGame(page, () => page.reload());
  await openMap(page);
  await expectState(page, 'days', /^1\.1:1 1\.2:next /);
  // Der andere Tab beginnt ein neues Spiel.
  await page.evaluate(() =>
    localStorage.setItem(
      'story',
      JSON.stringify({ stars: {}, current: '1.1', hints: [], game: 1 }),
    ),
  );
  await driveTo(page, '1.2');
  await openGame(page, () => page.reload());
  await expectState(page, 'modes', 'new endless');
});
