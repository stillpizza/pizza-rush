import { test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  bake,
  BAKE,
  expectState,
  goTo,
  makeDough,
  openDay,
  openMap,
  openSettings,
  pack,
  PAUSE,
  saveStory,
  skip,
  SLOTS,
  start,
  startCutting,
  takeOut,
  tap,
  ticketAt,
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

/** Jede Ansicht für sich: Lässt sich eine nicht mehr erreichen, fehlen die anderen nicht. */
const VIEWS: Record<string, (page: Page) => Promise<void>> = {
  start: async (page) => {
    await saveStory(page, STARS, '1.6');
    await openGame(page);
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
    await skip(page, 60);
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
    await expectState(page, 'day', /^Tag/);
  },
  endbild: async (page) => {
    await start(page, { order: TWO_TOMATOES_ONE_CHEESE });
    await goBroke(page);
  },
};

for (const [name, open] of Object.entries(VIEWS)) {
  test(name, async ({ page }, { project }) => {
    await open(page);
    // Bis Einblendungen vorbei sind.
    await page.waitForTimeout(900);
    await page.screenshot({ path: `vergleich/bilder/${name}-${project.name}.png` });
  });
}
