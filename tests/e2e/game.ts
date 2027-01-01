import { expect, type Page } from '@playwright/test';
import { Queue } from '../../src/core/customers';
import { Thrower, type FlyingKind } from '../../src/core/flight';
import { bestOf, serializeGames, type FinishedGame } from '../../src/core/highscore';
import { LESSONS, type Lesson } from '../../src/core/hints';
import { INGREDIENTS, type Garnish, type Ingredient } from '../../src/core/ingredients';
import { createChoice, createExtras, type Order } from '../../src/core/order';
import { ENDLESS } from '../../src/core/plan';
import { deriveRandom } from '../../src/core/random';
import { DAYS, type DayId } from '../../src/core/story';
import { openGame } from './open';

export type Point = readonly [number, number];

/** Die Knöpfe auf dem Startbildschirm. Mit einem Stern rückt „Neues Spiel“ nach unten. */
export const MODE = {
  continue: [196, 553],
  new: [196, 553],
  newAgain: [119, 611],
  // Zwischen zwei Stationen, sonst zählte der nächste Tipp dort als Doppeltipp.
  endless: [196, 611],
} as const;
/** Das Zahnrad auf dem Startbildschirm und was dahinter liegt. */
export const SETTINGS = [360, 31] as const;
export const SETTING = {
  sound: [118, 184],
  music: [118, 246],
  storyHints: [118, 344],
  endlessHints: [274, 344],
  reset: [196, 410],
  done: [196, 486],
} as const;
/** Die Tage auf der Karte. */
export const DAY: Record<DayId, Point> = {
  '1.1': [96, 548],
  '1.2': [286, 548],
  '1.3': [286, 436],
  '1.4': [96, 436],
  '1.5': [96, 324],
  '1.6': [286, 324],
  '1.7': [262, 212],
};
/** Die Knöpfe auf der Tageskarte und der Pfeil oben links auf der Karte. */
export const GO = [260, 575] as const;
export const BACK = [106, 575] as const;
export const ARROW = [27, 34] as const;
/** So lange zählt nach einem Wechsel kein Tipp, sonst träfe ein Doppeltipp das Falsche. */
export const SETTLE_MS = 450;
/** Alle Orte in Punkten des Spielfelds. */
export const FIELD_SIZE = [393, 659] as const;
export const STATION = {
  counter: [51, 610],
  prep: [148, 610],
  oven: [245, 610],
  finish: [342, 610],
} as const;
export const ACCEPT = [99, 519] as const;
export const COLLECT = [294, 519] as const;
export const POT = [292, 419] as const;
export const ROLL_AREA = [196, 214] as const;
export const DOUGH_BOX = [104, 424] as const;
/** Mitte einer Schale, von links gezählt. */
export const bowlAt = (place: number): Point => [51 + place * 97, 415];
/** Was bei einer festen Bestellung zur ersten Pizza in den Schalen liegt. */
export const FIRST_CHOICE: readonly Ingredient[] = ['mushroom', 'tomato', 'cheese', 'bacon'];
/** Die Schalen zur ersten Pizza. */
export const BOWL = {
  mushroom: bowlAt(0),
  tomato: bowlAt(1),
  cheese: bowlAt(2),
  bacon: bowlAt(3),
} as const;
export const MORE = [104, 521] as const;
export const BAKE = [292, 521] as const;
/** „Zur Pizza“ beim Schneiden. */
export const DONE = [196, 623] as const;
export const SLOTS: readonly Point[] = [
  [168, 436],
  [110, 312],
  [274, 312],
];
/** Mitte der Pizza an der Station Anrichten. */
export const PIZZA = [196, 262] as const;
/** Mitte eines Platzes für Extras, von links gezählt. */
export const extraAt = (place: number): Point => [45 + place * 87, 485];
/** Was bei einer festen Bestellung zur ersten Pizza bereitsteht. */
export const FIRST_EXTRAS: readonly Garnish[] = ['basil', 'rocket', 'parmesan'];
export const EXTRA = { basil: extraAt(0), rocket: extraAt(1), parmesan: extraAt(2) } as const;
/** Dort hält der Finger ein Extra, wenn es hier landen soll, gemessen ab der Mitte der Pizza. */
export const holdOver = ([x, y]: Point): Point => [PIZZA[0] + x + 36, PIZZA[1] + y + 33];
export const PACK = [328, 495] as const;
/** Der Pause-Knopf, die Knöpfe im Pause-Menü und die der Rückfragen. */
export const PAUSE = [36, 43] as const;
export const RESUME = [196, 428] as const;
export const RESTART = [118, 354] as const;
export const QUIT = [274, 354] as const;
export const YES = [196, 358] as const;
export const NO = RESUME;
/** Die Knöpfe unter dem Kassenbon des endlosen Spiels. */
export const LEAVE = [118, 600] as const;
export const AGAIN = [275, 600] as const;
/** Das Neonschild auf dem Startbildschirm und „Schließen“ auf der Tafel dahinter. */
export const SIGN = [189, 216] as const;
export const CLOSE_BOARD = [274, 590] as const;
export const TURN_BOARD = [118, 590] as const;
/** So lange zählt ein zweiter Tipp auf denselben Knopf am Tresen nicht, mit etwas Luft. */
export const COUNTER_LOCK_MS = 250;
/** Mitte eines schmalen Zettels, von links gezählt. */
export const ticketAt = (index: number): Point => [98 + index * 58.5, 45];

export const TWO_TOMATOES_ONE_CHEESE: Order = {
  items: [
    { kind: 'tomato', count: 2 },
    { kind: 'cheese', count: 1 },
  ],
  stage: 'classic',
  pieces: 4,
  garnishes: [],
};
export const SIX_PIECES_WITH_BASIL: Order = {
  ...TWO_TOMATOES_ONE_CHEESE,
  pieces: 6,
  garnishes: ['basil'],
};

export const WITH_TWO_EXTRAS: Order = {
  ...SIX_PIECES_WITH_BASIL,
  garnishes: ['rocket', 'garlic-oil'],
};

export const expectState = (page: Page, name: string, value: string | RegExp, timeout = 15_000) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value, { timeout });

export const readState = async (page: Page, name: string) =>
  (await page.locator('html').getAttribute(`data-${name}`)) ?? '';

/** Der erste Zufallswert, dessen abgeleitete Folge passt. So bleiben die Spielregeln unverändert. */
function findSeed(fits: (random: () => number) => boolean): number {
  for (let seed = 1; seed < 2 ** 22; seed++) {
    if (fits(deriveRandom(() => seed / 2 ** 32))) return seed / 2 ** 32;
  }
  throw new Error('Kein passender Zufallswert');
}

function firstThrown(
  random: () => number,
  count: number,
  ingredients: readonly Ingredient[],
): FlyingKind[] {
  const thrower = new Thrower(random);
  const kinds: FlyingKind[] = [];
  while (kinds.length < count)
    kinds.push(...thrower.advance(50, ingredients).map((item) => item.kind));
  return kinds;
}

interface Setup {
  /**
   * Was der erste Kunde bestellt. An einem Arbeitstag muss es das dort geben, mit etwas Neuem. Die
   * Backstufe entfällt, wenn sie dort noch niemand wünscht.
   */
  order?: Order;
  /**
   * Was zu seiner Pizza in den Schalen liegt. Alles Bestellte muss dabei sein. Ohne Angabe ist es im
   * endlosen Spiel `FIRST_CHOICE` und an einem Arbeitstag Zufall.
   */
  choice?: readonly Ingredient[];
  /** Welche drei Extras zu ihr bereitstehen, ebenso. */
  extras?: readonly Garnish[];
  /** Ein Arbeitstag statt des endlosen Spiels. Die Tage davor sind mit einem Stern geschafft. */
  day?: DayId;
  /** Schimmel schon nach 13 statt nach 20 Zutaten. */
  mold?: boolean;
  /** Was dem Spieler schon erklärt ist. Ohne Angabe alles, damit nichts das Spiel anhält. */
  seen?: readonly Lesson[];
}

/** Startet das Spiel am Tresen. Ohne Bestellung mit echtem Zufall. */
export async function start(
  page: Page,
  {
    order: wanted,
    day,
    choice = day ? undefined : FIRST_CHOICE,
    extras = day ? undefined : FIRST_EXTRAS,
    mold = false,
    seen,
  }: Setup = {},
): Promise<void> {
  const plan = DAYS.find(({ id }) => id === day) ?? ENDLESS;
  const order = wanted && (plan.stages.length > 0 ? wanted : { ...wanted, stage: null });
  const matches = (kinds: readonly string[], wanted?: readonly string[]) =>
    !wanted || kinds.join() === wanted.join();
  const seeds = order && [
    findSeed(
      (random) =>
        JSON.stringify(new Queue(random, plan).waiting[0]!.order) === JSON.stringify(order),
    ),
    findSeed((random) => {
      const kinds = firstThrown(random, 20, plan.ingredients);
      if (mold) return kinds[13] === 'mold';
      const tomatoes = kinds.filter((kind) => kind === 'tomato').length;
      return !kinds.includes('mold') && kinds.indexOf('tomato') < 6 && tomatoes > 4;
    }),
    findSeed((random) => matches(createChoice(order, random, plan), choice)),
    findSeed((random) => matches(createExtras(order, random, plan), extras)),
  ];
  await page.addInitScript((seeds) => {
    const { random } = Math;
    // Nur die Spielregeln rufen den Zufall losgelöst von Math auf. Phaser braucht echten Zufall.
    Math.random = function (this: unknown) {
      return this === Math ? random() : (seeds?.shift() ?? random());
    };
    // Die Spieluhr lässt sich vorspulen: Dann laufen dieselben Bilder ab, nur ohne Warten.
    const request = window.requestAnimationFrame.bind(window);
    let waiting: FrameRequestCallback[] = [];
    let ahead = 0;
    const run = () => {
      const callbacks = waiting;
      waiting = [];
      for (const callback of callbacks) callback(performance.now() + ahead);
    };
    const loop = () => {
      run();
      request(loop);
    };
    window.requestAnimationFrame = (callback) => waiting.push(callback);
    request(loop);
    // Beim Vorspulen sieht niemand zu. Ohne Grafikkarte würde das Zeichnen fast die ganze Zeit kosten.
    let hidden = false;
    for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext]) {
      const { drawArrays, drawElements } = prototype;
      prototype.drawArrays = function (...args) {
        if (!hidden) drawArrays.apply(this, args);
      };
      prototype.drawElements = function (...args) {
        if (!hidden) drawElements.apply(this, args);
      };
    }
    Object.assign(window, {
      skip: (ms: number) => {
        hidden = true;
        for (let left = ms; left > 0; left -= 50) {
          ahead += 50;
          run();
        }
        hidden = false;
      },
    });
  }, seeds);
  if (day) {
    const stars = Object.fromEntries(before(day).map((id) => [id, 1]));
    await saveStory(page, stars, day, seen);
  } else await saveStory(page, {}, '1.1', seen);
  await openGame(page);
  if (day) {
    await openMap(page);
    await driveTo(page, day);
  } else await tap(page, MODE.endless);
  await expectState(page, 'scene', 'play');
}

const before = (day: DayId) => (Object.keys(DAY) as DayId[]).filter((id) => id < day);

/** Legt vor dem ersten Laden einen Fortschritt an. Was das Spiel danach speichert, bleibt. */
export const saveStory = (
  page: Page,
  stars: Partial<Record<DayId, number>>,
  current: DayId = '1.1',
  hints: readonly Lesson[] = LESSONS,
) =>
  page.addInitScript((saved) => {
    if (localStorage.getItem('story') === null) localStorage.setItem('story', saved);
  }, JSON.stringify({ stars, current, hints }));

/** Ein endloses Spiel mit so vielen perfekten Pizzen und Pizzen mit Fehlern. */
export const finishedGame = (
  perfect: number,
  flawed: number,
  at = Date.now() - 60_000,
  minutes = 12,
): FinishedGame => ({
  at,
  playedMs: minutes * 60_000,
  perfect,
  flawed,
  missed: 10,
  burnt: 2,
  income: 8 * perfect + 4 * flawed,
  tips: 2 * perfect,
  spent: 5 * (perfect + flawed),
});

/** Legt vor dem ersten Laden beendete Spiele an. */
export const saveGames = (page: Page, games: readonly FinishedGame[]) =>
  page.addInitScript(
    (saved) => {
      if (localStorage.getItem('highscores') === null) localStorage.setItem('highscores', saved);
    },
    serializeGames(bestOf(games)),
  );

export async function openSettings(page: Page): Promise<void> {
  await tap(page, SETTINGS);
  await expectState(page, 'modes', 'settings');
}

export async function openMap(page: Page): Promise<void> {
  const modes = await readState(page, 'modes');
  await tap(page, modes.startsWith('continue') ? MODE.continue : MODE.new);
  await expectState(page, 'scene', 'map');
  await page.waitForTimeout(SETTLE_MS);
}

/** Öffnet auf der Karte die Tageskarte. */
export async function openDay(page: Page, day: DayId): Promise<void> {
  await tap(page, DAY[day]);
  await expectState(page, 'card', new RegExp(`^Tag ${day} `));
  await page.waitForTimeout(SETTLE_MS);
}

/** Beginnt einen Tag, bis der Tresen zu sehen ist. */
export async function driveTo(page: Page, day: DayId): Promise<void> {
  await openDay(page, day);
  await tap(page, GO);
  await expectState(page, 'scene', 'play');
}

/** Wartet, bis der letzte Zug auch im Zustand steht: Das Spiel schreibt ihn nur einmal je Bild. */
export const nextFrame = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );

/** Spult die Spielzeit vor. */
export const skip = (page: Page, seconds: number) =>
  page.evaluate(
    (ms) => (window as unknown as { skip: (ms: number) => void }).skip(ms),
    seconds * 1000,
  );

/** Bildschirmposition zu einem Punkt im Spielfeld. */
export async function at(page: Page, [x, y]: Point): Promise<[number, number]> {
  const box = (await page.locator('canvas').boundingBox())!;
  return [box.x + (x / FIELD_SIZE[0]) * box.width, box.y + (y / FIELD_SIZE[1]) * box.height];
}

export async function drag(page: Page, from: Point, to: Point): Promise<void> {
  await page.mouse.move(...(await at(page, from)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, to)), { steps: 3 });
  await page.mouse.up();
}

export async function tap(page: Page, point: Point, count = 1): Promise<void> {
  const [x, y] = await at(page, point);
  for (let i = 0; i < count; i++) await page.mouse.click(x, y);
}

/** Doppeltipp, wie ihn der Browser auf diesem Gerät meldet. */
/** Tippt im Browser genau zu diesen Zeiten, weil Tipps von außen auf langsamen Rechnern zu spät kämen. */
export async function tapAtTimes(
  page: Page,
  taps: readonly { point: Point; ms: number }[],
): Promise<void> {
  const list = await Promise.all(
    taps.map(async ({ point, ms }) => ({ at: await at(page, point), ms })),
  );
  await page.evaluate((entries) => {
    const start = performance.now();
    entries.forEach(({ at: [clientX, clientY], ms }) => {
      for (const type of ['pointerdown', 'pointerup']) {
        const buttons = type === 'pointerdown' ? 1 : 0;
        const touch = { clientX, clientY, buttons, pointerId: 99, isPrimary: true };
        const event = new PointerEvent(type, touch);
        Object.defineProperty(event, 'timeStamp', { value: start + ms });
        window.dispatchEvent(event);
      }
    });
  }, list);
}

export async function doubleTap(page: Page, point: Point, hasTouch: boolean): Promise<void> {
  const [x, y] = await at(page, point);
  if (!hasTouch) return page.mouse.dblclick(x, y);
  await page.touchscreen.tap(x, y);
  await page.touchscreen.tap(x, y);
}

export async function goTo(page: Page, station: keyof typeof STATION): Promise<void> {
  await tap(page, STATION[station]);
  await expectState(page, 'station', station);
}

/** Mehrere Züge in einem Schritt, damit währenddessen keine Zeit vergeht. Ein Punkt allein ist ein Tipp. */
export async function strokeAtOnce(page: Page, strokes: readonly Point[][]): Promise<void> {
  const points = await Promise.all(
    strokes.map((stroke) => Promise.all(stroke.map((point) => at(page, point)))),
  );
  await page.evaluate((strokes) => {
    for (const points of strokes) {
      const send = (type: string, [clientX, clientY]: [number, number], buttons: number) =>
        window.dispatchEvent(
          new PointerEvent(type, { clientX, clientY, buttons, pointerId: 99, isPrimary: true }),
        );
      send('pointerdown', points[0]!, 1);
      for (const point of points) send('pointermove', point, 1);
      send('pointerup', points.at(-1)!, 0);
    }
  }, points);
}

export const THREE_TAPS: Point[][] = [[ROLL_AREA], [ROLL_AREA], [ROLL_AREA]];

/** Teigballen holen, ausrollen und mit Sauce bestreichen. Echte Züge prüft „Arbeitsfläche“. */
export async function makeDough(page: Page): Promise<void> {
  await expectState(page, 'step', 'dough');
  await strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA], ...THREE_TAPS, [POT, ROLL_AREA]]);
  await expectState(page, 'sauce', 'true');
}

/** Der ganze Vorrat, etwa „3“ von allem, mit Abweichungen. */
export const stockOf = (count: number, others: Partial<Record<Ingredient, number>> = {}) =>
  INGREDIENTS.map((kind) => `${kind}:${others[kind] ?? count}`).join(' ');

export const times = (kind: Ingredient, count: number) => Array<Ingredient>(count).fill(kind);

/**
 * Zieht diese Zutaten aus ihren Schalen auf den Boden, sobald die Theke dort ist. Eine Zahl nimmt so
 * viele Portionen, egal welche: Ohne feste Bestellung ist vorher nicht bekannt, was in den Schalen liegt.
 */
export async function addToppings(
  page: Page,
  wanted: readonly Ingredient[] | number = 1,
): Promise<void> {
  await expectState(page, 'step', 'toppings');
  const before = Number(await readState(page, 'toppings'));
  const choice = (await readState(page, 'choice')).split(' ') as Ingredient[];
  const stock = await readStock(page);
  const kinds =
    typeof wanted === 'number'
      ? choice.flatMap((kind) => times(kind, Number(stock[kind]))).slice(0, wanted)
      : wanted;
  expect(choice).toEqual(expect.arrayContaining([...kinds]));
  await strokeAtOnce(
    page,
    kinds.map((kind) => [bowlAt(choice.indexOf(kind)), ROLL_AREA]),
  );
  await expectState(page, 'toppings', String(before + kinds.length));
}

/** Geht zum Schneiden. */
export async function startCutting(page: Page): Promise<void> {
  await goTo(page, 'prep');
  await tap(page, MORE);
  await expectState(page, 'cutting', 'true');
}

/** Vorrat je Zutat und insgesamt. */
export async function readStock(page: Page) {
  const stock = Object.fromEntries(
    (await readState(page, 'stock')).split(' ').map((entry) => entry.split(':')),
  ) as Record<Ingredient, string>;
  const counts = INGREDIENTS.map((kind) => Number(stock[kind]));
  return { ...stock, total: counts.reduce((sum, count) => sum + count, 0) };
}

/**
 * Wartet, bis eine passende Zutat gut sichtbar ist, und liefert ihren Ort. Auf Wunsch wischt sie im
 * selben Schritt hindurch, von `from` oder von dicht daneben: Bis zu einem zweiten Aufruf wäre die Zutat
 * auf langsamen Rechnern weitergeflogen.
 */
export async function waitForFlying(
  page: Page,
  kind?: FlyingKind,
  { swipe = false, from }: { swipe?: boolean; from?: Point } = {},
): Promise<Point> {
  const box = (await page.locator('canvas').boundingBox())!;
  return page.evaluate(
    ([kind, swipe, from, box, [width, height]]) =>
      new Promise<[number, number]>((resolve, reject) => {
        const end = Date.now() + 20_000;
        const send = (type: string, x: number, y: number, buttons: number) =>
          window.dispatchEvent(
            new PointerEvent(type, {
              clientX: box.x + (x / width) * box.width,
              clientY: box.y + (y / height) * box.height,
              buttons,
              pointerId: 99,
              isPrimary: true,
            }),
          );
        const look = () => {
          const entries = (document.documentElement.dataset.flying ?? '').split(' ');
          for (const entry of entries) {
            const [, name, left, top] = entry.split(':');
            if (!name || (kind ? name !== kind : name === 'mold')) continue;
            const [x, y] = [Number(left), Number(top)];
            if (y <= 120 || y >= 500) continue;
            // Der Wisch darf nichts anderes treffen, das dicht daneben fliegt.
            const crowded = entries.some((other) => {
              const [, , otherX, otherY] = other.split(':');
              return other !== entry && Math.hypot(Number(otherX) - x, Number(otherY) - y) < 65;
            });
            if (crowded) continue;
            if (swipe) {
              const [startX, startY] = from ?? [x - 14, y];
              send('pointerdown', startX, startY, 1);
              send('pointermove', x + 14, y, 1);
              send('pointerup', x + 14, y, 0);
            }
            return resolve([x, y]);
          }
          if (Date.now() > end) return reject(new Error('Keine passende Zutat'));
          requestAnimationFrame(look);
        };
        look();
      }),
    [kind, swipe, from, box, FIELD_SIZE] as const,
  );
}

/** Wischt schnell durch die nächste passende Zutat. */
export const sliceNext = (page: Page, kind?: FlyingKind) =>
  waitForFlying(page, kind, { swipe: true });

/** Nimmt die Bestellung des vordersten Kunden an. Ist noch keiner da, vergeht die Zeit bis zum nächsten. */
export async function accept(page: Page): Promise<void> {
  await goTo(page, 'counter');
  while ((await readState(page, 'waiting')) === '0') await skip(page, 2);
  const before = (await readState(page, 'tickets')).split(' ').filter(Boolean).length;
  await expectState(page, 'accept', 'Annehmen');
  await tap(page, ACCEPT);
  await expectState(page, 'tickets', new RegExp(`^(\\S+ ?){${before + 1}}$`));
  await page.waitForTimeout(COUNTER_LOCK_MS);
}

/** Belegt eine Pizza für die Bestellung, die gerade dran ist, und bringt sie in den Ofen. */
export async function bake(page: Page, kinds?: readonly Ingredient[] | number): Promise<void> {
  await goTo(page, 'prep');
  await makeDough(page);
  await addToppings(page, kinds);
  const before = await readState(page, 'oven');
  await tap(page, BAKE);
  await expectState(page, 'oven', new RegExp(`^${before}.*:raw`));
  await expectState(page, 'dough', '');
}

/** Holt die Pizza von diesem Platz, sobald sie diese Stufe hat. */
export async function takeOut(page: Page, slot: number, stage: string): Promise<void> {
  await goTo(page, 'oven');
  const reached = new RegExp(`(^| )${slot}:\\d+:${stage}`);
  for (let i = 0; i < 60 && !reached.test(await readState(page, 'oven')); i++) {
    await skip(page, 0.5);
  }
  await tap(page, SLOTS[slot]!);
}

/** Bäckt eine Pizza und holt sie bei dieser Backstufe heraus, bis sie an der Station Anrichten liegt. */
export async function bakeAndTakeOut(
  page: Page,
  kinds: readonly Ingredient[] = ['tomato', 'cheese', 'tomato'],
  stage = 'classic',
): Promise<void> {
  await bake(page, kinds);
  await takeOut(page, 0, stage);
  await goTo(page, 'finish');
  await expectState(page, 'pack', 'on');
}

/** Tippt dieses Extra an seinem Platz so schnell zweimal an, dass keine Zeit vergeht. */
export async function scatter(page: Page, ...kinds: readonly Garnish[]): Promise<void> {
  const extras = (await readState(page, 'extras')).split(' ');
  expect(extras).toEqual(expect.arrayContaining([...kinds]));
  await strokeAtOnce(
    page,
    kinds.flatMap((kind) => {
      const place = extraAt(extras.indexOf(kind));
      return [[place], [place]];
    }),
  );
}

/**
 * Zieht ein Extra von seinem Platz an diesen Stellen der Pizza entlang, gemessen ab ihrer Mitte.
 *
 * @param letGo sonst bleibt der Finger liegen
 */
export async function strew(
  page: Page,
  from: Point,
  path: readonly Point[],
  letGo = true,
): Promise<void> {
  await page.mouse.move(...(await at(page, from)));
  await page.mouse.down();
  for (const point of path) {
    await page.mouse.move(...(await at(page, holdOver(point))), { steps: 6 });
  }
  if (letGo) await page.mouse.up();
}

/** Schneidet die Pizza an der Station Anrichten per Doppeltipp, verteilt Extras und packt sie ein. */
export async function pack(
  page: Page,
  { cuts = 0, garnishes = [] }: { cuts?: number; garnishes?: readonly Garnish[] } = {},
): Promise<void> {
  await goTo(page, 'finish');
  await strokeAtOnce(
    page,
    Array.from({ length: cuts * 2 }, () => [PIZZA]),
  );
  await scatter(page, ...garnishes);
  const wanted = `:${cuts}:${garnishes.join('\\+')}`;
  await expectState(page, 'board', new RegExp(`^\\d+:\\w+${wanted}( |$)`));
  const [, ...others] = (await readState(page, 'board')).split(' ');
  await tap(page, PACK);
  await expectState(page, 'board', others.join(' '));
  // Ein zweiter Tipp gleich danach gälte als Doppeltipp.
  if (others.length) await page.waitForTimeout(450);
}
