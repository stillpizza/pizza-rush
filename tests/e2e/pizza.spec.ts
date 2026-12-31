import { expect, test, type Page } from '@playwright/test';
import type { Ingredient } from '../../src/core/ingredients';
import type { Order } from '../../src/core/order';
import {
  accept,
  at,
  bake,
  bakeAndTakeOut,
  BOWL,
  doubleTap,
  drag,
  expectState,
  FIELD_SIZE,
  goTo,
  makeDough,
  PIZZA,
  readState,
  scatter,
  SIX_PIECES_WITH_BASIL,
  skip,
  SLOTS,
  start,
  tap,
  type Point,
} from './game';

/** Nimmt eine Bestellung an und geht zum Zubereiten. */
async function startOrder(page: Page): Promise<void> {
  test.slow();
  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await accept(page);
}

/** Wie viel von einem Kreis im Bild gelb wie geriebener Käse, weiß wie Mozzarella und tomatenrot ist. */
async function colorsAt(page: Page, point: Point, reach: number) {
  const [x, y] = await at(page, point);
  const { width } = (await page.locator('canvas').boundingBox())!;
  const radius = (reach / FIELD_SIZE[0]) * width;
  const clip = { x: x - radius, y: y - radius, width: 2 * radius, height: 2 * radius };
  const image = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async (image) => {
    const picture = new Image();
    picture.src = `data:image/png;base64,${image}`;
    await picture.decode();
    const canvas = document.createElement('canvas');
    const [width, height] = [(canvas.width = picture.width), (canvas.height = picture.height)];
    const pen = canvas.getContext('2d')!;
    pen.drawImage(picture, 0, 0);
    const { data } = pen.getImageData(0, 0, width, height);
    let [yellow, white, red, all] = [0, 0, 0, 0];
    for (let i = 0; i < width * height; i++) {
      const away = Math.hypot((i % width) - width / 2, Math.floor(i / width) - height / 2);
      if (away > width / 2) continue;
      const [r, g, b] = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!];
      all++;
      if (r > 195 && g > 135 && g > b * 1.35) yellow++;
      if (r > 200 && g > 190 && b > 165) white++;
      if (r > 150 && g < 110 && b < 90) red++;
    }
    return { yellow: yellow / all, white: white / all, red: red / all };
  }, image);
}

test('jede Portion verteilt sich auf der Pizza, gezogen oder doppelt getippt', async ({
  page,
  hasTouch,
}, info) => {
  await startOrder(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'look', 'raw|sauce|||');
  await expectState(page, 'step', 'toppings');
  await drag(page, BOWL.tomato, [250, 230]);
  await expectState(page, 'look', 'raw|sauce|tomato||');
  await doubleTap(page, BOWL.cheese, hasTouch);
  await expectState(page, 'look', 'raw|sauce|tomato+cheese||');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('roh.png') });
});

test('im Ofen wechselt das Bild mit jeder Backstufe, bis die Pizza verbrannt ist', async ({
  page,
}, info) => {
  await startOrder(page);
  await bake(page, ['tomato', 'cheese']);
  await goTo(page, 'oven');
  for (const stage of ['raw', 'light', 'classic', 'crisp', 'burnt']) {
    if (stage !== 'raw') await skip(page, 6);
    await expectState(page, 'look', `0:${stage}|sauce|tomato+cheese||`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: info.outputPath(`${stage}.png`) });
  }
});

test('an der Station Anrichten liegt dieselbe Pizza wie im Ofen', async ({ page }) => {
  await startOrder(page);
  await bake(page, ['tomato', 'cheese', 'mushroom']);
  await goTo(page, 'oven');
  await skip(page, 13);
  const baked = 'classic|sauce|tomato+cheese+mushroom||';
  await expectState(page, 'look', `0:${baked}`);
  await tap(page, SLOTS[0]!);
  await expectState(page, 'look', '');
  await goTo(page, 'finish');
  await expectState(page, 'look', baked);
});

test('Käse ist nur zu sehen, wenn welcher darauf ist, und mehr davon bedeckt mehr', async ({
  page,
}, info) => {
  const others: Ingredient[] = ['tomato', 'bacon'];
  const shares: number[] = [];
  for (const portions of [0, 1, 3]) {
    await startOrder(page);
    const cheese = Array<Ingredient>(portions).fill('cheese');
    await bakeAndTakeOut(page, [...others, ...cheese]);
    await expectState(
      page,
      'look',
      new RegExp(`^classic\\|sauce\\|tomato\\+bacon(\\+cheese){${portions}}\\|`),
    );
    await page.waitForTimeout(500);
    shares.push((await colorsAt(page, PIZZA, 100)).yellow);
    await page.screenshot({ path: info.outputPath(`kaese-${portions}.png`) });
  }
  const [none, one, three] = shares as [number, number, number];
  expect(none).toBeLessThan(0.04);
  expect(one).toBeGreaterThan(none + 0.08);
  expect(three).toBeGreaterThan(one + 0.2);
});

const TWO_MOZZARELLA_ONE_CORN: Order = {
  items: [
    { kind: 'mozzarella', count: 2 },
    { kind: 'corn', count: 1 },
  ],
  stage: 'classic',
  pieces: 4,
  garnishes: [],
};

test('Mozzarella liegt weiß neben Mais und Oliven, geriebener Käse daneben bleibt gelb', async ({
  page,
}, info) => {
  const choice: Ingredient[] = ['corn', 'mozzarella', 'olive', 'cheese'];
  const seen: Awaited<ReturnType<typeof colorsAt>>[] = [];
  for (const kinds of [
    ['corn', 'olive'],
    ['mozzarella', 'corn', 'olive', 'mozzarella'],
    ['mozzarella', 'corn', 'olive', 'cheese', 'cheese'],
  ] as Ingredient[][]) {
    test.slow();
    await start(page, { order: TWO_MOZZARELLA_ONE_CORN, choice });
    await accept(page);
    await bake(page, kinds);
    await expectState(page, 'toppings', '0');
    await goTo(page, 'oven');
    await skip(page, 13);
    await tap(page, SLOTS[0]!);
    await goTo(page, 'finish');
    await expectState(page, 'look', `classic|sauce|${kinds.join('+')}||`);
    await page.waitForTimeout(500);
    seen.push(await colorsAt(page, PIZZA, 100));
    await page.screenshot({ path: info.outputPath(`mozzarella-${seen.length}.png`) });
  }
  const [without, two, both] = seen;
  expect(without!.white).toBeLessThan(0.02);
  expect(two!.white).toBeGreaterThan(without!.white + 0.12);
  expect(both!.white).toBeGreaterThan(without!.white + 0.05);
  expect(both!.yellow).toBeGreaterThan(two!.yellow + 0.1);
});

test('auch wer sofort loslegt, findet gefüllte Schalen vor', async ({ page }, info) => {
  await startOrder(page);
  await goTo(page, 'prep');
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
  await page.waitForTimeout(100);
  expect((await colorsAt(page, BOWL.tomato, 26)).red).toBeGreaterThan(0.15);
  expect((await colorsAt(page, BOWL.cheese, 26)).yellow).toBeGreaterThan(0.15);
  await page.screenshot({ path: info.outputPath('schalen.png') });
});

test('Schnitte und Extras sind auf der Pizza zu sehen', async ({ page }, info) => {
  await startOrder(page);
  await bakeAndTakeOut(page, ['tomato', 'cheese']);
  const baked = 'classic|sauce|tomato+cheese';
  await expectState(page, 'look', `${baked}||`);
  const [x, y] = PIZZA;
  // Der zweite Schnitt zuerst: Im Bild zählt die Reihenfolge nicht.
  await drag(page, [x - 160, y], [x + 160, y]);
  await expectState(page, 'look', `${baked}|90|`);
  await drag(page, [x - 80, y + 139], [x + 80, y - 139]);
  await expectState(page, 'look', `${baked}|30+90|`);
  await scatter(page, 'basil', 'rocket');
  await expectState(
    page,
    'look',
    /^classic\|sauce\|tomato\+cheese\|30\+90\|basil-\d+\+rocket-\d+$/,
  );
  expect(await readState(page, 'board')).toBe('1:classic:2:basil+rocket');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('fertig.png') });
});
