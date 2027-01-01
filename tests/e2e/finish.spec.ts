import { expect, test, type Page } from '@playwright/test';
import type { Garnish } from '../../src/core/ingredients';
import {
  accept,
  at,
  bake,
  bakeAndTakeOut,
  doubleTap,
  drag,
  expectState,
  EXTRA,
  extraAt,
  goTo,
  nextFrame,
  PACK,
  pack,
  PIZZA,
  readState,
  scatter,
  SIX_PIECES_WITH_BASIL,
  skip,
  start,
  STATION,
  strew,
  strokeAtOnce,
  takeOut,
  tap,
  ticketAt,
  TWO_TOMATOES_ONE_CHEESE,
  WITH_TWO_EXTRAS,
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

/** Eine Pizza für diese Bestellung liegt an der Station Anrichten. */
async function ready(
  page: Page,
  order = SIX_PIECES_WITH_BASIL,
  extras?: readonly Garnish[],
): Promise<void> {
  test.slow();
  await start(page, { order, extras });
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
  await strokeAtOnce(page, [across(90), [PIZZA], [PIZZA], [EXTRA.basil, PIZZA]]);
  await page.waitForTimeout(400);
  await expectState(page, 'board', '');
  await expectState(page, 'extras', '');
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

const LEFT_TO_RIGHT: Point[] = [
  [-170, -20],
  [170, -20],
];
const BACK: Point[] = [
  [170, 30],
  [-170, 30],
];
/** Wie viel Prozent der Portion schon auf der Pizza sind. */
async function shareOf(page: Page, kind: Garnish): Promise<number> {
  await nextFrame(page);
  return Number(new RegExp(`${kind}:(\\d+)`).exec(await readState(page, 'strewn'))![1]);
}

test('gezogen landet ein Extra auf dem Weg, erst die ganze Portion zählt und kostet', async ({
  page,
}, info) => {
  await ready(page);
  await expectState(page, 'extras', 'basil rocket parmesan');
  const money = Number(await readState(page, 'money'));
  await strew(page, EXTRA.rocket, LEFT_TO_RIGHT);
  const half = await shareOf(page, 'rocket');
  expect(half).toBeGreaterThan(38);
  expect(half).toBeLessThan(60);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath('angefangen.png') });
  await expectState(page, 'board', '1:classic:0:');
  await expectState(page, 'money', String(money));
  await expectState(page, 'tickets', '1:happy:cuts:0/3,basil:0/1');

  await goTo(page, 'oven');
  await goTo(page, 'finish');
  await expectState(page, 'extras', 'basil rocket parmesan');
  await expectState(page, 'strewn', `basil:0 rocket:${half} parmesan:0`);
  await drag(page, ...across(90));
  await strew(page, EXTRA.rocket, [...BACK, ...LEFT_TO_RIGHT]);
  await expectState(page, 'board', '1:classic:1:rocket');
  await expectState(page, 'strewn', 'basil:0 rocket:100 parmesan:0');
  await expectState(page, 'money', String(money - 1));
  // Falsch, aber das Bestellte passt noch dazu.
  await expectState(page, 'tickets', '1:happy:cuts:1/3,basil:0/1,rocket:1/0');
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath('falsch.png') });
  await strew(page, EXTRA.basil, [...BACK, ...LEFT_TO_RIGHT, ...BACK]);
  await expectState(page, 'board', '1:classic:1:rocket+basil');
  await expectState(page, 'money', String(money - 2));
});

test('daneben oder nur einmal angetippt ändert nichts, noch einmal dasselbe auch nicht', async ({
  page,
  hasTouch,
}) => {
  await ready(page);
  const money = Number(await readState(page, 'money'));
  await drag(page, EXTRA.basil, [30, 110]);
  await strokeAtOnce(page, [[EXTRA.basil]]);
  await page.waitForTimeout(500);
  await expectState(page, 'strewn', 'basil:0 rocket:0 parmesan:0');
  await expectState(page, 'money', String(money));

  await doubleTap(page, EXTRA.basil, hasTouch);
  await expectState(page, 'board', '1:classic:0:basil');
  await expectState(page, 'look', /\|basil-\d+$/);
  await strew(page, EXTRA.basil, LEFT_TO_RIGHT, false);
  await expectState(page, 'hint', 'Ist schon drauf');
  await page.mouse.up();
  await expectState(page, 'board', '1:classic:0:basil');
  await expectState(page, 'money', String(money - 1));
});

test('wer still hält, streut weiter', async ({ page }) => {
  await ready(page, SIX_PIECES_WITH_BASIL, ['oregano', 'chili', 'basil']);
  await strew(page, extraAt(0), [[-40, 20]], false);
  const before = await shareOf(page, 'oregano');
  await skip(page, 2);
  await page.waitForTimeout(100);
  const after = await shareOf(page, 'oregano');
  expect(after).toBeGreaterThan(before + 25);
  expect(after).toBeLessThan(before + 60);
  await page.mouse.up();
  await expectState(page, 'board', '1:classic:0:');
});

test('zwei Extras: gleich nach dem Doppeltipp eingepackt zählen beide', async ({ page }, info) => {
  await ready(page, WITH_TWO_EXTRAS, ['garlic-oil', 'chili-oil', 'rocket']);
  await expectState(page, 'tickets', '1:happy:cuts:0/3,rocket:0/1,garlic-oil:0/1');
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath('zwei-extras.png') });
  await tap(page, ticketAt(0));
  await expectState(
    page,
    'details',
    '1 happy tomato:2,cheese:1 classic 6 rocket+garlic-oil finish',
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath('zwei-extras-details.png') });
  await tap(page, ticketAt(0));
  await expectState(page, 'details', '');
  await scatter(page, 'rocket');
  await expectState(page, 'tickets', '1:happy:cuts:0/3,rocket:1/1,garlic-oil:0/1');
  await strokeAtOnce(page, [
    ...Array.from({ length: 6 }, () => [PIZZA]),
    [extraAt(0)],
    [extraAt(0)],
    [PACK],
  ]);
  await expectState(page, 'board', '');
  await tap(page, STATION.counter);
  await expectState(page, 'bill', '1 | passt | passt | passt | +3 $ | 13 $ kassieren');
});

test('angefangen eingepackt fehlt das Bestellte, Falsches ist kein Fehler', async ({ page }) => {
  await ready(page, WITH_TWO_EXTRAS, ['garlic-oil', 'chili-oil', 'rocket']);
  await strew(page, extraAt(0), LEFT_TO_RIGHT);
  await strew(page, extraAt(1), LEFT_TO_RIGHT);
  await pack(page, { cuts: 3, garnishes: ['rocket'] });
  await tap(page, STATION.counter);
  await expectState(page, 'bill', '1 | passt nicht | passt | passt | +1 $ | 9 $ kassieren');
});

test('jede Pizza bringt ihre eigenen drei Extras mit', async ({ page }) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page);
  await takeOut(page, 0, '(light|classic|crisp)');
  await takeOut(page, 1, '(light|classic|crisp)');
  await goTo(page, 'finish');
  for (let i = 0; i < 2; i++) {
    // Alles Bestellte steht bereit.
    const [, slip] = /cuts:0\/\d(\S*)/.exec(await readState(page, 'tickets'))!;
    const wanted = slip!
      .split(',')
      .filter(Boolean)
      .map((entry) => entry.split(':')[0]!);
    const extras = (await readState(page, 'extras')).split(' ');
    expect(new Set(extras).size).toBe(3);
    expect(extras).toEqual(expect.arrayContaining(wanted));
    await tap(page, PACK);
    await page.waitForTimeout(450);
  }
  await expectState(page, 'extras', '');
});

test('zuerst herausgeholt, zuerst eingepackt, der Spieler bleibt an der Station', async ({
  page,
}, info) => {
  test.slow();
  await start(page);
  for (let i = 0; i < 2; i++) await accept(page);
  await bake(page);
  await bake(page, 2);
  await takeOut(page, 1, '(light|classic|crisp)');
  await takeOut(page, 0, '(light|classic|crisp)');
  await expectState(page, 'badges', /finish:2/);
  await goTo(page, 'finish');
  await expectState(page, 'board', /^2:\w+:0: 1:\w+:0:$/);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+:cuts:0/);
  await expectState(page, 'next', '1');
  await page.screenshot({ path: info.outputPath('danach.png') });
  await drag(page, ...across(90));
  await tap(page, PACK);
  await expectState(page, 'board', /^1:\w+:0:$/);
  await expectState(page, 'next', '');
  await expectState(page, 'badges', /pickups:1 .*finish:1/);
  await expectState(page, 'station', 'finish');
  // Es wartet noch eine, also geht es hier weiter und nicht am Tresen.
  await page.waitForTimeout(500);
  await expectState(page, 'pack', 'on');
  await page.keyboard.press('Space');
  await expectState(page, 'board', '');
  await expectState(page, 'badges', /pickups:2/);
  await expectState(page, 'tickets', /^1:\w+ 2:\w+$/);
  await expectState(page, 'pack', 'collect');
  await expectState(page, 'station', 'finish');
  // Gleich nach dem Einpacken bewirkt der Knopf noch nichts.
  await page.waitForTimeout(350);
  // Offene Details verdecken danach nicht die Rechnung.
  await tap(page, ticketAt(0));
  await expectState(page, 'details', /^1 /);
  await page.keyboard.press('Space');
  await expectState(page, 'station', 'counter');
  await expectState(page, 'details', '');
  await expectState(page, 'badges', /pickups:2/);
});

/** Gehört an der Station Anrichten zu „Abkassieren“ und am Tresen zum Knopf, der kassiert. */
const BOTH_BUTTONS: Point = [328, 515];

test('nach der letzten Pizza führt „Abkassieren“ zum Tresen, kassiert wird erst dort', async ({
  page,
}, info) => {
  await ready(page);
  const money = Number(await readState(page, 'money'));
  // Der zweite Tipp eines Doppeltipps wechselt noch nicht.
  await strokeAtOnce(page, [[PACK], [PACK]]);
  // Er steht sofort da, nicht erst nach der Zeit für einen Doppeltipp.
  await nextFrame(page);
  expect(await readState(page, 'pack')).toBe('collect');
  await expectState(page, 'badges', /pickups:1/);
  await expectState(page, 'station', 'finish');
  await page.screenshot({ path: info.outputPath('abkassieren.png') });
  await goTo(page, 'oven');
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'collect');
  await page.waitForTimeout(350);

  await strokeAtOnce(page, [[BOTH_BUTTONS], [BOTH_BUTTONS]]);
  await expectState(page, 'station', 'counter');
  await page.waitForTimeout(500);
  await expectState(page, 'bill', /^1 \| .* kassieren$/);
  await expectState(page, 'badges', /pickups:1/);
  await expectState(page, 'money', String(money));
  await tap(page, BOTH_BUTTONS);
  await expectState(page, 'bill', 'nothing');
  expect(Number(await readState(page, 'money'))).toBeGreaterThan(money);

  // Am Tresen wartet nichts mehr.
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'off');
  await tap(page, PACK);
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  await expectState(page, 'station', 'finish');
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

  // Ein Extra hängt noch am Finger, während die Leertaste einpackt.
  await strew(page, extraAt(0), [[-40, 0]], false);
  await expectState(page, 'strewn', /^[\w-]+:[1-9]/);
  await page.keyboard.press('Space');
  await page.mouse.move(...(await at(page, PIZZA)), { steps: 3 });
  await page.mouse.up();
  await expectState(page, 'board', /^3:\w+:0:$/);
  await page.waitForTimeout(200);
  await expectState(page, 'board', /^3:\w+:0:$/);
  await expectState(page, 'strewn', /^[\w-]+:0 [\w-]+:0 [\w-]+:0$/);
});

test('einpacken geht auch, wenn noch etwas fehlt', async ({ page }) => {
  await ready(page);
  await expectState(page, 'marks', 'true');
  await pack(page, { cuts: 2 });
  // Auf dem leeren Blech bleiben keine Markierungen stehen.
  await expectState(page, 'marks', 'false');
  await tap(page, STATION.counter);
  await expectState(page, 'bill', '1 | passt nicht | passt | passt nicht | +1 $ | 6 $ kassieren');
  expect(await readState(page, 'board')).toBe('');
});
