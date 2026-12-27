import { expect, test, type Page } from '@playwright/test';
import type { Ingredient } from '../../src/core/ingredients';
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
  GARNISH,
  goTo,
  makeDough,
  PIZZA,
  readState,
  SIX_PIECES_WITH_BASIL,
  skip,
  SLOTS,
  start,
  tap,
} from './game';

/** Nimmt eine Bestellung an und geht zum Zubereiten. */
async function startOrder(page: Page): Promise<void> {
  test.slow();
  await start(page, { order: SIX_PIECES_WITH_BASIL });
  await accept(page);
}

/** Anteil der Pizza an der Station Fertig, der so gelb ist wie geschmolzener Käse. */
async function cheeseShare(page: Page): Promise<number> {
  const [x, y] = await at(page, PIZZA);
  const { width } = (await page.locator('canvas').boundingBox())!;
  const radius = (100 / FIELD_SIZE[0]) * width;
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
    let [yellow, all] = [0, 0];
    for (let i = 0; i < width * height; i++) {
      const away = Math.hypot((i % width) - width / 2, Math.floor(i / width) - height / 2);
      if (away > width / 2) continue;
      const [red, green, blue] = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!];
      all++;
      if (red > 195 && green > 135 && green > blue * 1.35) yellow++;
    }
    return yellow / all;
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
  await drag(page, BOWL.tomato, [250, 300]);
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

test('an der Station Fertig liegt dieselbe Pizza wie im Ofen', async ({ page }) => {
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
  await startOrder(page);
  const others: Ingredient[] = ['tomato', 'bacon'];
  const shares: number[] = [];
  for (const portions of [0, 1, 3]) {
    if (portions > 0) await accept(page);
    const cheese = Array<Ingredient>(portions).fill('cheese');
    await bakeAndTakeOut(page, [...others, ...cheese]);
    await expectState(
      page,
      'look',
      new RegExp(`^classic\\|sauce\\|tomato\\+bacon(\\+cheese){${portions}}\\|`),
    );
    await page.waitForTimeout(500);
    shares.push(await cheeseShare(page));
    await page.screenshot({ path: info.outputPath(`kaese-${portions}.png`) });
    await page.keyboard.press('Space');
    await expectState(page, 'pack', 'off');
  }
  const [none, one, three] = shares as [number, number, number];
  expect(none).toBeLessThan(0.04);
  expect(one).toBeGreaterThan(none + 0.08);
  expect(three).toBeGreaterThan(one + 0.2);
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
  await drag(page, GARNISH.basil, PIZZA);
  await drag(page, GARNISH.rocket, PIZZA);
  await expectState(page, 'look', `${baked}|30+90|basil+rocket`);
  expect(await readState(page, 'board')).toBe('1:classic:2:basil+rocket');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('fertig.png') });
});
