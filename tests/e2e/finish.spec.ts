import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  at,
  bake,
  bakeAndTakeOut,
  doubleTap,
  drag,
  expectState,
  GARNISH,
  goTo,
  PACK,
  pack,
  PIZZA,
  readState,
  SIX_PIECES_WITH_BASIL,
  start,
  STATION,
  strokeAtOnce,
  takeOut,
  tap,
  ticketAt,
  TWO_TOMATOES_ONE_CHEESE,
  type Point,
} from './game';

/** Ein Wisch quer durch die Mitte der Pizza, die Richtung in Grad ab der Senkrechten. */
function across(angle: number, reach = 160): [Point, Point] {
  const [x, y] = PIZZA;
  const turned = (angle * Math.PI) / 180;
  const [dx, dy] = [Math.sin(turned) * reach, -Math.cos(turned) * reach];
  return [
    [x - dx, y - dy],
    [x + dx, y + dy],
  ];
}

/** Eine Pizza für diese Bestellung liegt an der Station Fertig. */
async function ready(page: Page, order = SIX_PIECES_WITH_BASIL): Promise<void> {
  test.slow();
  await start(page, { order });
  await accept(page);
  await bakeAndTakeOut(page);
  await expectState(page, 'board', '1:classic:0:');
}

test('ohne Pizza steht das dort, und „Einpacken“ ändert nichts', async ({ page }, info) => {
  await start(page);
  await accept(page);
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'off');
  await expectState(page, 'tickets', '1:happy');
  await tap(page, PACK);
  await page.keyboard.press('Space');
  await strokeAtOnce(page, [across(90), [PIZZA], [PIZZA], [GARNISH.basil, PIZZA]]);
  await page.waitForTimeout(400);
  await expectState(page, 'board', '');
  await expectState(page, 'hint', '');
  await expectState(page, 'money', '20');
  await page.screenshot({ path: info.outputPath('leer.png') });
});

test('drei Wische ergeben sechs Stücke, auch etwas schief, und bleiben beim Wechseln', async ({
  page,
}, info) => {
  await ready(page);
  await expectState(page, 'tickets', '1:happy:cuts:0/3,basil:0/1');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('ungeschnitten.png') });
  await drag(page, ...across(30));
  await expectState(page, 'board', '1:classic:1:');
  // Noch einmal dieselbe Richtung ist kein zweiter Schnitt.
  await drag(page, ...across(30));
  await expectState(page, 'hint', 'Hier ist schon geschnitten');
  await expectState(page, 'board', '1:classic:1:');
  await drag(page, ...across(100));
  await expectState(page, 'board', '1:classic:2:');
  await goTo(page, 'oven');
  await goTo(page, 'finish');
  await expectState(page, 'board', '1:classic:2:');
  await drag(page, ...across(140));
  await expectState(page, 'tickets', '1:happy:cuts:3/3,basil:0/1');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('geschnitten.png') });
});

test('waagerecht und senkrecht ergibt vier Stücke', async ({ page }) => {
  await ready(page, TWO_TOMATOES_ONE_CHEESE);
  await expectState(page, 'tickets', '1:happy:cuts:0/2');
  await strokeAtOnce(page, [across(90), across(0)]);
  await expectState(page, 'tickets', '1:happy:cuts:2/2');
});

test('ein Doppeltipp auf die Pizza setzt den nächsten Schnitt, ein Tipp keinen', async ({
  page,
  hasTouch,
}) => {
  await ready(page, TWO_TOMATOES_ONE_CHEESE);
  await strokeAtOnce(page, [[PIZZA]]);
  await page.waitForTimeout(500);
  await expectState(page, 'board', '1:classic:0:');
  await doubleTap(page, [150, 330], hasTouch);
  await expectState(page, 'board', '1:classic:1:');
  await doubleTap(page, PIZZA, hasTouch);
  await expectState(page, 'board', '1:classic:2:');
  await doubleTap(page, PIZZA, hasTouch);
  await expectState(page, 'hint', 'Hier ist schon geschnitten');
  await expectState(page, 'board', '1:classic:2:');
});

test('wer nur den Rand trifft, bekommt einen Hinweis statt eines Schnitts', async ({ page }) => {
  await ready(page);
  await drag(page, [80, 150], [310, 150]);
  await expectState(page, 'hint', 'Durch die Mitte schneiden');
  await expectState(page, 'board', '1:classic:0:');
  await expectState(page, 'hint', '');
});

test('ein Wisch darf auf einem Zettel oder auf „Einpacken“ beginnen', async ({ page }) => {
  await ready(page);
  const [x, y] = ticketAt(0);
  await drag(page, [x, y], [PIZZA[0] * 2 - x, PIZZA[1] * 2 - y]);
  await expectState(page, 'board', '1:classic:1:');
  await expectState(page, 'details', '');
  await drag(page, [250, 460], [100, 90]);
  await page.waitForTimeout(100);
  await expectState(page, 'board', /^1:classic:/);
  await expectState(page, 'pack', 'on');
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '1 happy tomato:2,cheese:1 classic 6 basil finish');
});

test('Extras verteilen sich per Ziehen und Doppeltipp, vor und nach dem Schneiden', async ({
  page,
  hasTouch,
}, info) => {
  await ready(page);
  const money = Number(await readState(page, 'money'));
  // Daneben losgelassen oder einmal angetippt: Nichts passiert.
  await drag(page, GARNISH.basil, [30, 110]);
  await strokeAtOnce(page, [[GARNISH.basil]]);
  await page.waitForTimeout(500);
  await expectState(page, 'board', '1:classic:0:');
  await expectState(page, 'money', String(money));

  await drag(page, GARNISH.rocket, PIZZA);
  await expectState(page, 'board', '1:classic:0:rocket');
  await expectState(page, 'money', String(money - 1));
  await expectState(page, 'tickets', '1:happy:cuts:0/3,basil:0/1,rocket:1/0');
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('falsch.png') });
  await drag(page, ...across(90));
  await expectState(page, 'board', '1:classic:1:rocket');
  await doubleTap(page, GARNISH.basil, hasTouch);
  await expectState(page, 'board', '1:classic:1:rocket+basil');
  await doubleTap(page, GARNISH.basil, hasTouch);
  await expectState(page, 'hint', 'Ist schon drauf');
  await expectState(page, 'money', String(money - 2));
});

test('zuerst herausgeholt, zuerst eingepackt, der Spieler bleibt an der Station', async ({
  page,
}) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page, ['tomato', 'bacon']);
  await takeOut(page, 1, '(light|classic|crisp)');
  await takeOut(page, 0, '(light|classic|crisp)');
  await expectState(page, 'badges', /finish:2/);
  await goTo(page, 'finish');
  await expectState(page, 'board', /^2:\w+:0: 1:\w+:0:$/);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+:cuts:0/);
  await drag(page, ...across(90));
  await tap(page, PACK);
  await expectState(page, 'board', /^1:\w+:0:$/);
  await expectState(page, 'badges', /pickups:1 .*finish:1/);
  await expectState(page, 'station', 'finish');
  await page.keyboard.press('Space');
  await expectState(page, 'board', '');
  await expectState(page, 'pack', 'off');
  await expectState(page, 'badges', /pickups:2/);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+$/);
});

test('ein Doppeltipp auf „Einpacken“ packt nur eine Pizza ein, Gehaltenes trifft nicht die nächste', async ({
  page,
}) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 3; i++) await accept(page);
  for (let i = 0; i < 3; i++) await bake(page);
  for (const slot of [0, 1, 2]) await takeOut(page, slot, '(light|classic|crisp)');
  await goTo(page, 'finish');
  await expectState(page, 'board', /^1:\w+:0: 2:\w+:0: 3:\w+:0:$/);
  await strokeAtOnce(page, [[PACK], [PACK]]);
  await expectState(page, 'board', /^2:\w+:0: 3:\w+:0:$/);
  await page.waitForTimeout(500);
  await expectState(page, 'board', /^2:\w+:0: 3:\w+:0:$/);

  // Das Basilikum hängt noch am Finger, während die Leertaste einpackt.
  await page.mouse.move(...(await at(page, GARNISH.basil)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, PIZZA)), { steps: 3 });
  await page.keyboard.press('Space');
  await page.mouse.up();
  await expectState(page, 'board', /^3:\w+:0:$/);
  await page.waitForTimeout(200);
  await expectState(page, 'board', /^3:\w+:0:$/);
});

test('einpacken geht auch, wenn noch etwas fehlt', async ({ page }) => {
  await ready(page);
  await expectState(page, 'marks', 'true');
  await pack(page, { cuts: 2 });
  // Auf dem leeren Blech bleiben keine Markierungen stehen.
  await expectState(page, 'marks', 'false');
  await tap(page, STATION.counter);
  await expectState(
    page,
    'bill',
    '1 | passt | passt | 4 statt 6 Stück | 1 basil fehlt | +3 $ | 11 $ kassieren',
  );
  expect(await readState(page, 'board')).toBe('');
});
