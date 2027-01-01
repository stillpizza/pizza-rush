import { expect, test, type Page } from '@playwright/test';
import { HINTS } from '../../src/core/hints';
import type { Order } from '../../src/core/order';
import {
  accept,
  addToppings,
  bake,
  bakeAndTakeOut,
  BAKE,
  bowlAt,
  doubleTap,
  expectState,
  goTo,
  drag,
  driveTo,
  makeDough,
  MODE,
  MORE,
  nextFrame,
  PACK,
  PIZZA,
  openMap,
  pack,
  readState,
  ROLL_AREA,
  SETTLE_MS,
  skip,
  SLOTS,
  start,
  startCutting,
  STATION,
  takeOut,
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

const FITTING = ['tomato', 'cheese', 'tomato'] as const;
/** Der Spieler kennt alles außer den Hinweisen beim Herausholen. */
const OVEN_NEW = HINTS.filter((hint) => hint !== 'early' && hint !== 'late');

/** Wartet, bis „OK“ reagiert, und liest den Hinweis. */
async function confirm(page: Page): Promise<void> {
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, OK);
  await expectState(page, 'help', '');
}

/** Welche Hinweise gelesen sind. Die Hand mit den ersten Schritten prüft first-steps.spec.ts. */
const savedHints = async (page: Page) => {
  const { hints } = await page.evaluate(
    () => JSON.parse(localStorage.getItem('story')!) as { hints: string[] },
  );
  return hints.filter((hint) => hint !== 'firstSteps');
};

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

const missing = (what: string) =>
  `Zu wenig drauf | ${what} | Für jede fehlende Portion zahlt der Kunde 2 $ weniger, und du bekommst weniger Trinkgeld. Noch kannst du nachlegen.`;
const surplus = (what: string) =>
  `Das wäre zu viel | ${what} | Für jede Portion zu viel zahlt der Kunde 2 $ weniger, und du bekommst weniger Trinkgeld. Diese hier kommt zurück in die Schale.`;

/** Am Montag, mit fertigem Boden vor den vollen Schalen. */
async function prepare(page: Page): Promise<void> {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1', seen: [] });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
}

test('Montag: wer zu wenig auflegt, erfährt es vor dem Ofen', async ({ page }, info) => {
  await prepare(page);
  await addToppings(page, ['tomato']);
  await tap(page, BAKE);
  await expectState(page, 'help', missing('1 von 2, 0 von 1'));
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('zu-wenig.png') });
  // „OK“ liegt über den Schalen, ein Doppeltipp legt nichts auf.
  await tap(page, OK, 2);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'toppings', '1');
  await expectState(page, 'oven', '');
  expect(await savedHints(page)).toEqual(['missing']);
  // Nachlegen geht noch. Unvollständig darf sie jetzt trotzdem in den Ofen.
  await addToppings(page, ['tomato']);
  await tap(page, BAKE);
  await goTo(page, 'oven');
  await expectState(page, 'oven', /^0:1:raw$/);
  await expectState(page, 'help', '');
});

test('der Hinweis kommt auch beim Doppeltipp auf die Pizza', async ({ page, hasTouch }) => {
  await prepare(page);
  await addToppings(page, ['tomato', 'cheese']);
  await doubleTap(page, PIZZA, hasTouch);
  await expectState(page, 'help', missing('1 von 2'));
  await confirm(page);
  await page.waitForTimeout(SETTLE_MS);
  await doubleTap(page, PIZZA, hasTouch);
  await expectState(page, 'step', 'dough');
  await expectState(page, 'help', '');
});

test('und mit der Leertaste', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Ohne Tastatur.');
  await prepare(page);
  await page.keyboard.press('Space');
  await nextFrame(page);
  await expectState(page, 'help', '');
  await addToppings(page, ['tomato', 'cheese']);
  await page.keyboard.press('Space');
  await expectState(page, 'help', missing('1 von 2'));
});

/** Zieht eine Portion aus ihrer Schale auf die Pizza, ohne zu prüfen, ob sie dort landet. */
async function dragTopping(page: Page, kind: string): Promise<void> {
  const choice = (await readState(page, 'choice')).split(' ');
  await drag(page, bowlAt(choice.indexOf(kind)), ROLL_AREA);
}

test('Montag: eine Portion zu viel bleibt beim ersten Mal in der Schale', async ({
  page,
}, info) => {
  await prepare(page);
  await addToppings(page, ['cheese']);
  const money = await readState(page, 'money');
  await dragTopping(page, 'cheese');
  await expectState(page, 'help', surplus('nur 1 bestellt'));
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('zu-viel.png') });
  await tap(page, OK);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'toppings', '1');
  await expectState(page, 'money', money);
  await expectState(page, 'help', '');
  // Es fehlen noch die Tomaten.
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, BAKE);
  await expectState(page, 'help', missing('0 von 2'));
  await confirm(page);
  expect(await savedHints(page)).toEqual(['surplus', 'missing']);
  // Wer sie trotzdem will, bekommt sie jetzt auf die Pizza.
  await page.waitForTimeout(SETTLE_MS);
  await addToppings(page, ['cheese']);
  await nextFrame(page);
  await expectState(page, 'help', '');
});

test('auch eine nicht bestellte Zutat bleibt in der Schale', async ({ page, hasTouch }, info) => {
  await prepare(page);
  await expectState(page, 'step', 'toppings');
  const choice = (await readState(page, 'choice')).split(' ');
  await doubleTap(page, bowlAt(choice.indexOf('mushroom')), hasTouch);
  await expectState(page, 'help', surplus('nicht bestellt'));
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('nicht-bestellt.png') });
  await confirm(page);
  await nextFrame(page);
  await expectState(page, 'toppings', '0');
});

test('drei fehlende Zutaten passen nebeneinander', async ({ page }, info) => {
  const order: Order = {
    ...TWO_TOMATOES_ONE_CHEESE,
    items: [
      { kind: 'salami', count: 2 },
      { kind: 'mushroom', count: 1 },
      { kind: 'tomato', count: 2 },
    ],
  };
  await start(page, { order, day: '1.1', seen: [] });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
  await dragTopping(page, 'cheese');
  await expectState(page, 'help', surplus('nicht bestellt'));
  await confirm(page);
  await page.waitForTimeout(SETTLE_MS);
  await addToppings(page, ['cheese']);
  await tap(page, BAKE);
  await expectState(page, 'help', missing('0 von 2, 0 von 1, 0 von 2'));
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('drei-fehlen.png') });
});

test('Dienstag: das erste Schneiden ist erklärt, bevor etwas fliegt', async ({ page }, info) => {
  await start(page, { order: ONION, day: '1.2', seen: [] });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await tap(page, MORE);
  await expectState(
    page,
    'help',
    'So schneidest du | Wische durch die Zutaten oder tippe sie doppelt an. Mehrere in einem Wisch bringen mehr. Sind alle Schalen voll, kommt nichts mehr.',
  );
  // Die Bewegung läuft, obwohl das Spiel stillsteht, und beginnt immer wieder von vorn.
  await expectState(page, 'demo', '+1');
  await page.screenshot({ path: info.outputPath('schneiden-1.png') });
  await expectState(page, 'demo', '+1 +1 +2');
  await page.screenshot({ path: info.outputPath('schneiden-2.png') });
  await expectState(page, 'demo', '');
  await expectState(page, 'demo', '+1');
  await tap(page, OK);
  await expectState(page, 'help', '');
  await expectState(page, 'demo', '');
  await waitForFlying(page);
  expect(await savedHints(page)).toEqual(['slicing']);
  await goTo(page, 'prep');
  await startCutting(page);
  await waitForFlying(page);
  await expectState(page, 'help', '');
});

test('Dienstag: der erste Schimmel hält an, bevor er zu treffen ist', async ({ page }, info) => {
  await start(page, { order: ONION, day: '1.2', mold: true, seen: ['cutting', 'slicing'] });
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
  expect(await savedHints(page)).toEqual(['cutting', 'slicing', 'mold']);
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
  await start(page, { day: '1.4', seen: HINTS.filter((hint) => hint !== 'baking') });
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

test('zu früh angetippt bleibt die Pizza beim ersten Mal im Ofen', async ({ page }, info) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, seen: OVEN_NEW });
  await accept(page);
  await bake(page, FITTING);
  await goTo(page, 'oven');
  await skip(page, 3);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Noch roh');
  await expectState(page, 'help', '');
  await skip(page, 5);
  await expectState(page, 'oven', '0:1:light');
  await tap(page, SLOTS[0]!);
  await expectState(
    page,
    'help',
    /^Noch zu früh \| zart statt klassisch \| Die falsche Bräunung kostet dich 2 \$ und Trinkgeld\. Lass sie backen, /,
  );
  await skip(page, 60);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('zu-frueh.png') });
  // „OK“ liegt über der Pizza, ein Doppeltipp holt sie nicht heraus.
  await tap(page, OK, 2);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'oven', '0:1:light');
  await skip(page, 5);
  await expectState(page, 'oven', '0:1:classic');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Genau richtig!');
  await expectState(page, 'badges', /finish:1/);
  expect(await savedHints(page)).toContain('early');
});

test('wer sie trotzdem noch einmal antippt, bekommt sie zu früh', async ({ page }) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, seen: ['baking'] });
  await accept(page);
  await bake(page, FITTING);
  await takeOut(page, 0, 'light');
  await expectState(page, 'help', /^Noch zu früh/);
  await confirm(page);
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'note', 'Etwas früh');
  await expectState(page, 'board', /^1:light:/);
  await expectState(page, 'help', '');
});

test('zu spät kommt sie heraus, und der Hinweis erklärt den Abzug', async ({ page }, info) => {
  test.slow();
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, seen: OVEN_NEW });
  await accept(page);
  await bake(page, FITTING);
  await takeOut(page, 0, 'crisp');
  await expectState(
    page,
    'help',
    /^Zu lange gebacken \| kross statt klassisch \| Die falsche Bräunung kostet dich 2 \$ und Trinkgeld\. Hol die nächste /,
  );
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('zu-spaet.png') });
  await confirm(page);
  await expectState(page, 'oven', '');
  await expectState(page, 'board', /^1:crisp:/);
  await expectState(page, 'badges', /finish:1/);

  await accept(page);
  await bake(page, 1);
  // Was der zweite Kunde wünscht, ist Zufall. Nur zu spät ist hier von Belang.
  await takeOut(page, 0, 'crisp');
  await expectState(page, 'note', /^(Etwas spät|Genau richtig!)$/);
  await expectState(page, 'help', '');
});

test('Montag: verbrannt erklärt der Ofen, was jetzt zu tun ist', async ({ page }, info) => {
  await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1', seen: [] });
  await accept(page);
  await bake(page, FITTING);
  await goTo(page, 'counter');
  await skip(page, 25);
  await expectState(page, 'oven', '0:1:burnt');
  await expectState(page, 'help', '');
  const money = await readState(page, 'money');
  await tap(page, STATION.oven);
  await expectState(
    page,
    'help',
    'Verbrannt! | Das Geld dafür ist weg, und der Kunde wartet noch. Wirf sie mit einem Tipp weg und mach eine neue.',
  );
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('verbrannt.png') });
  await tap(page, OK, 2);
  await expectState(page, 'help', '');
  await nextFrame(page);
  await expectState(page, 'oven', '0:1:burnt');
  await page.waitForTimeout(SETTLE_MS);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'oven', '');
  await expectState(page, 'board', '');
  await expectState(page, 'money', money);
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page, FITTING);
  await tap(page, BAKE);
  await expectState(page, 'oven', '0:1:raw');
});

test('Donnerstag: erst verbrannt, dann die Bräunung', async ({ page }, info) => {
  const seen = HINTS.filter((hint) => hint !== 'baking' && hint !== 'burnt');
  await start(page, { day: '1.4', seen });
  await accept(page);
  await bake(page);
  await skip(page, 20);
  await expectState(page, 'oven', '0:1:crisp');
  await skip(page, 5);
  await tap(page, STATION.oven);
  await expectState(page, 'help', /^Verbrannt!/);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: info.outputPath('verbrannt-donnerstag.png') });
  await tap(page, OK);
  await expectState(page, 'help', /^Bräunung nach Wunsch/);
  await confirm(page);
  await expectState(page, 'oven', '0:1:burnt');
  expect((await savedHints(page)).sort()).toEqual([...HINTS].sort());
});

test('fehlt nur ein Teil, ist die Pizza sofort eingepackt', async ({ page }) => {
  await start(page, { order: WITH_TWO_EXTRAS, day: '1.5', seen: ['baking', 'missing'] });
  await accept(page);
  await bakeAndTakeOut(page);
  await pack(page, { cuts: 1, garnishes: ['rocket'] });
  await expectState(page, 'pack', 'collect');
  await expectState(page, 'help', '');
});

test('sind die Tutorials im endlosen Spiel aus, kommt kein Hinweis', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tutorials-endless', 'off'));
  await start(page, { order: BASIL, mold: true, seen: [] });
  await accept(page);
  await goTo(page, 'prep');
  await makeDough(page);
  // Pilze hat niemand bestellt, und alles andere fehlt.
  await addToppings(page, ['mushroom']);
  await nextFrame(page);
  await expectState(page, 'help', '');
  await tap(page, BAKE);
  await goTo(page, 'oven');
  await expectState(page, 'oven', /^0:1:raw$/);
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
  await tap(page, MODE.newAgain, 2);
  await expectState(page, 'modes', 'question');
  await tap(page, MODE.endless);
  await tap(page, [104, 613]);
  await page.keyboard.press('Space');
  await expectState(page, 'modes', 'question');
  await page.screenshot({ path: info.outputPath('rueckfrage.png') });
  await tap(page, [196, 428]);
  await expectState(page, 'modes', 'continue new endless');
  await tap(page, MODE.newAgain);
  await page.keyboard.press('Escape');
  await expectState(page, 'modes', 'continue new endless');
  expect(await savedHints(page)).toEqual([...HINTS]);

  await tap(page, MODE.newAgain);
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
