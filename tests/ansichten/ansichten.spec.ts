import { test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  bake,
  BAKE,
  COLLECT,
  expectState,
  finishedGame,
  goTo,
  makeDough,
  nextFrame,
  openDay,
  openMap,
  openSettings,
  pack,
  PAUSE,
  saveGames,
  saveStory,
  SETTLE_MS,
  SIGN,
  skip,
  SLOTS,
  start,
  startCutting,
  takeOut,
  tap,
  ticketAt,
  TURN_BOARD,
  TWO_TOMATOES_ONE_CHEESE,
  WITH_TWO_EXTRAS as order,
} from '../e2e/game';
import { openGame } from '../e2e/open';

/** Welche Extras zu dieser Bestellung bereitstehen. */
const extras = ['rocket', 'basil', 'garlic-oil'] as const;
const STARS = { '1.1': 3, '1.2': 2, '1.3': 1, '1.4': 1, '1.5': 1 };

/** Der kürzeste Weg zum Ende: alles Geld für zwei Pizzen ausgeben, die nacheinander verbrennen. */
async function goBroke(page: Page): Promise<void> {
  await accept(page);
  for (const toppings of [8, 7]) {
    await bake(page, toppings);
    await goTo(page, 'oven');
    await skip(page, 30);
    await tap(page, SLOTS[0]!);
  }
  await expectState(page, 'over', /^sold/);
}

/** Wartet, bis der erste Kunde an der vollen Schlange vorbeigeht. */
async function missOne(page: Page): Promise<void> {
  const html = page.locator('html');
  for (let i = 0; i < 300; i++) {
    const [waiting, missed] = [
      await html.getAttribute('data-waiting'),
      await html.getAttribute('data-missed'),
    ];
    if (waiting === '4' && missed) return;
    await skip(page, 1);
    await nextFrame(page);
  }
}

/** Freitag, bis vor dem ersten eiligen Kunden noch einer steht. */
async function meetHurried(page: Page): Promise<void> {
  const html = page.locator('html');
  await start(page, { day: '1.5' });
  for (let i = 0; i < 200; i++) {
    const guests = ((await html.getAttribute('data-guests')) ?? '').split(' ');
    const waiting = Number(await html.getAttribute('data-waiting'));
    if (waiting > 1 && guests[1] === 'hurried') return;
    if (waiting > 1) await accept(page);
    await skip(page, 1);
    await nextFrame(page);
  }
}

const games = [
  finishedGame(33, 8, Date.UTC(2026, 11, 30, 12)),
  finishedGame(25, 6, Date.UTC(2026, 11, 29, 12)),
  finishedGame(9, 4, Date.UTC(2026, 11, 28, 12)),
];

/** Verkauft eine Pizza und verpasst danach zehn Kunden. */
async function missTen(page: Page): Promise<void> {
  await accept(page);
  await bake(page, ['tomato', 'tomato', 'cheese']);
  await takeOut(page, 0, 'classic');
  await pack(page, { cuts: 2 });
  await goTo(page, 'counter');
  await tap(page, COLLECT);
  await expectState(page, 'tickets', '');
  await skip(page, 360);
  await expectState(page, 'over', 'sold:1');
}

/** Jede Ansicht für sich: Lässt sich eine nicht mehr erreichen, fehlen die anderen nicht. */
const VIEWS: Record<string, (page: Page) => Promise<void>> = {
  start: async (page) => {
    await saveStory(page, STARS, '1.6');
    await saveGames(page, games);
    await openGame(page);
  },
  highscore: async (page) => {
    await saveGames(page, games);
    await openGame(page);
    await tap(page, SIGN);
    await expectState(page, 'modes', 'highscore');
  },
  'letzte-spiele': async (page) => {
    await saveGames(page, games);
    await openGame(page);
    await tap(page, SIGN);
    await expectState(page, 'modes', 'highscore');
    await page.waitForTimeout(SETTLE_MS);
    await tap(page, TURN_BOARD);
  },
  einstellungen: async (page) => {
    await openGame(page);
    await openSettings(page);
  },
  karte: async (page) => {
    await saveStory(page, STARS, '1.6');
    await openGame(page);
    await openMap(page);
  },
  tageskarte: async (page) => {
    await saveStory(page, STARS, '1.6');
    await openGame(page);
    await openMap(page);
    await openDay(page, '1.6');
  },
  tresen: async (page) => {
    await start(page, { order, extras });
    await skip(page, 150);
  },
  verpasst: async (page) => {
    await start(page);
    await missOne(page);
    await page.waitForTimeout(500);
  },
  'verpasst-zubereiten': async (page) => {
    await start(page);
    await goTo(page, 'prep');
    await missOne(page);
  },
  danach: async (page) => {
    await start(page);
    for (let i = 0; i < 3; i++) {
      await accept(page);
      await skip(page, 25);
    }
    for (let i = 0; i < 3; i++) await bake(page, 2);
    for (let slot = 0; slot < 3; slot++)
      await takeOut(page, slot, '(light|classic|crisp|dark|burnt)');
    await goTo(page, 'finish');
  },
  freitag: async (page) => {
    await saveStory(page, STARS, '1.5');
    await openGame(page);
    await openMap(page);
    await openDay(page, '1.5');
  },
  eilig: meetHurried,
  'eilig-zettel': async (page) => {
    await meetHurried(page);
    await accept(page);
    await accept(page);
    await goTo(page, 'prep');
  },
  sonntag: async (page) => {
    await saveStory(page, { ...STARS, '1.6': 1 }, '1.7');
    await openGame(page);
    await openMap(page);
    await openDay(page, '1.7');
  },
  zettel: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await tap(page, ticketAt(0));
  },
  zubereiten: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, ['tomato', 'cheese']);
  },
  schneiden: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await startCutting(page);
    await page.waitForTimeout(600);
  },
  ofen: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await bake(page);
    await goTo(page, 'oven');
    await skip(page, 8);
  },
  anrichten: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await bake(page);
    await takeOut(page, 0, 'classic');
    await goTo(page, 'finish');
  },
  kassieren: async (page) => {
    await start(page, { order, extras });
    await accept(page);
    await bake(page);
    await takeOut(page, 0, 'classic');
    await pack(page, { cuts: 3, garnishes: ['rocket', 'garlic-oil'] });
    await goTo(page, 'counter');
    await skip(page, 10);
  },
  pause: async (page) => {
    await start(page, { order, extras });
    await tap(page, PAUSE);
  },
  hinweis: async (page) => {
    await start(page, { order, extras, seen: [] });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, ['tomato']);
    await tap(page, BAKE);
  },
  tagesabschluss: async (page) => {
    await start(page, { order: TWO_TOMATOES_ONE_CHEESE, day: '1.1' });
    await goBroke(page);
  },
  endbild: async (page) => {
    await saveGames(page, games);
    await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
    await goBroke(page);
  },
  rekord: async (page) => {
    await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
    await missTen(page);
  },
};

for (const [name, open] of Object.entries(VIEWS)) {
  test(name, async ({ page }, { project }) => {
    await open(page);
    // Bis Einblendungen vorbei sind.
    await page.waitForTimeout(500);
    await page.screenshot({ path: `vergleich/bilder/${name}-${project.name}.png` });
  });
}
