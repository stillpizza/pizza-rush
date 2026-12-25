import { expect, test, type Page } from '@playwright/test';
import { openGame } from './open';
import { hasAudio, readTracks, recordTracks } from './tracks';

type Point = readonly [number, number];
type Kind = 'tomato' | 'mushroom' | 'cheese' | 'bacon' | 'mold';

const ROLL_AREA = [190, 772] as const;
const CAN = [49, 772] as const;
const DOUGH_BOX = [336, 772] as const;
const SHOVEL = [336, 665] as const;
const slotAt = (slot: number): Point => [54 + slot * 94, 650];

const expectState = (page: Page, name: string, value: string | RegExp, timeout = 15_000) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value, { timeout });

/** Startet das Spiel mit echtem Zufall und ohne Teig. */
async function start(page: Page): Promise<void> {
  await openGame(page);
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
}

/**
 * Startet mit fester Bestellung (2 Tomaten, 1 Käse) und wirft diese Zutaten rund 20 Sekunden lang
 * reihum, je zwei auf einmal. Ohne Angabe und danach kommen nur noch Tomaten, und jeder weitere Kunde will 1 Tomate, 1 Pilz, halbfertig.
 */
async function startOrder(
  page: Page,
  { kinds = [], wish = 'done', moldAfter = 20 }: Partial<Script> = {},
): Promise<void> {
  const stage = { half: 0, done: 0.5, browned: 0.9 }[wish];
  const queue = kinds.length ? Array.from({ length: 40 }, (_, i) => kinds[i % kinds.length]!) : [];
  const throws = queue.flatMap((kind, i) => [
    ...(i % 2 ? [] : [0, 0]), // kürzeste Pause, zwei Zutaten
    ['tomato', 'mushroom', 'cheese', 'bacon'].indexOf(kind) / 4 + 0.1,
    ...[0.5, 0.5, 0.5, 0.5], // Start, Ziel, Höhe, Drehung
  ]);
  await page.addInitScript(
    (values) => {
      const random = Math.random;
      // Nur die Spielregeln rufen den Zufall losgelöst von Math auf. Phaser braucht echten Zufall.
      Math.random = function (this: unknown) {
        return this === Math ? random() : (values.shift() ?? 0);
      };
    },
    [0, 0, 0.9, 0.4, 0, stage, (moldAfter - 13) / 8 + 0.05, ...throws],
  );
  await start(page);
  await expectState(page, 'order', 'tomato:0/2 cheese:0/1');
  await expectState(page, 'wish', wish);
}

interface Script {
  kinds: readonly Kind[];
  wish: 'half' | 'done' | 'browned';
  moldAfter: number;
}

/** Bildschirmposition zu einem Punkt im Spielfeld. */
async function at(page: Page, [x, y]: Point): Promise<[number, number]> {
  const box = (await page.locator('canvas').boundingBox())!;
  return [box.x + (x / 390) * box.width, box.y + (y / 844) * box.height];
}

async function drag(page: Page, from: Point, to: Point): Promise<void> {
  await page.mouse.move(...(await at(page, from)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, to)), { steps: 3 });
  await page.mouse.up();
}

async function tap(page: Page, point: Point, count = 1): Promise<void> {
  const [x, y] = await at(page, point);
  for (let i = 0; i < count; i++) await page.mouse.click(x, y);
}

/** Mehrere Züge in einem Schritt, damit währenddessen keine Zeit vergeht. Ein Punkt allein ist ein Tipp. */
async function strokeAtOnce(page: Page, strokes: readonly Point[][]): Promise<void> {
  const box = (await page.locator('canvas').boundingBox())!;
  await page.evaluate(
    ([strokes, box]) => {
      for (const points of strokes) {
        const send = (type: string, [x, y]: readonly [number, number], buttons: number) =>
          window.dispatchEvent(
            new PointerEvent(type, {
              clientX: box.x + (x / 390) * box.width,
              clientY: box.y + (y / 844) * box.height,
              buttons,
              pointerId: 99,
              isPrimary: true,
            }),
          );
        send('pointerdown', points[0]!, 1);
        for (const point of points) send('pointermove', point, 1);
        send('pointerup', points.at(-1)!, 0);
      }
    },
    [strokes, box] as const,
  );
}

const THREE_TAPS: Point[][] = [[ROLL_AREA], [ROLL_AREA], [ROLL_AREA]];

/** Teigballen holen, ausrollen und mit Sauce bestreichen. Echte Züge prüft „Arbeitsfläche“. */
async function makeDough(page: Page): Promise<void> {
  await strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA], ...THREE_TAPS, [CAN, ROLL_AREA]]);
  await expectState(page, 'sauce', 'true');
}

/** Doppeltipp auf die Schaufel. Das Ziehen prüft „Ofen“. */
const useShovel = (page: Page) => strokeAtOnce(page, [[SHOVEL], [SHOVEL]]);

/** Doppeltipp, wie ihn der Browser auf diesem Gerät meldet. */
async function doubleTap(page: Page, point: Point, hasTouch: boolean): Promise<void> {
  const [x, y] = await at(page, point);
  if (!hasTouch) return page.mouse.dblclick(x, y);
  await page.touchscreen.tap(x, y);
  await page.touchscreen.tap(x, y);
}

/**
 * Wartet, bis eine passende Zutat gut sichtbar ist, und liefert ihren Ort. Auf Wunsch wischt sie im
 * selben Schritt hindurch: Bis zu einem zweiten Aufruf wäre die Zutat auf langsamen Rechnern weitergeflogen.
 */
async function waitForFlying(page: Page, kind?: Kind, swipe = false): Promise<Point> {
  const box = (await page.locator('canvas').boundingBox())!;
  return page.evaluate(
    ([kind, swipe, box]) =>
      new Promise<[number, number]>((resolve, reject) => {
        const end = Date.now() + 20_000;
        const send = (type: string, x: number, y: number, buttons: number) =>
          window.dispatchEvent(
            new PointerEvent(type, {
              clientX: box.x + (x / 390) * box.width,
              clientY: box.y + (y / 844) * box.height,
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
            if (y <= 200 || y >= 520) continue;
            // Der Wisch darf nichts anderes treffen, das dicht daneben fliegt.
            const crowded = entries.some((other) => {
              const [, , otherX, otherY] = other.split(':');
              return other !== entry && Math.hypot(Number(otherX) - x, Number(otherY) - y) < 60;
            });
            if (crowded) continue;
            if (swipe) {
              send('pointerdown', x - 12, y, 1);
              send('pointermove', x + 12, y, 1);
              send('pointerup', x + 12, y, 0);
            }
            return resolve([x, y]);
          }
          if (Date.now() > end) return reject(new Error('Keine passende Zutat'));
          requestAnimationFrame(look);
        };
        look();
      }),
    [kind, swipe, box] as const,
  );
}

/** Wischt schnell durch die nächste passende Zutat. */
const sliceNext = (page: Page, kind?: Kind) => waitForFlying(page, kind, true);

/** Belegt den Boden mit so vielen Zutaten. */
async function slice(page: Page, kinds: readonly (Kind | undefined)[]): Promise<void> {
  for (const kind of kinds) {
    const before = Number(await page.locator('html').getAttribute('data-toppings'));
    await sliceNext(page, kind);
    await expectState(page, 'toppings', String(before + 1));
  }
}

/** Belegt eine Pizza mit einer Zutat und bringt sie in den Ofen. */
async function bakeOne(page: Page, slot = 0): Promise<void> {
  await makeDough(page);
  await slice(page, [undefined]);
  await useShovel(page);
  await expectState(page, 'oven', new RegExp(`${slot}:raw`));
}

/** Schiebt eine Pizza im Ofen, gemessen in Punkten des Spielfelds. */
function push(page: Page, dy: number, { slot = 0, dx = 0 } = {}): Promise<void> {
  const [x, y] = slotAt(slot);
  return drag(page, [x, y], [x + dx, y + dy]);
}

const serve = (page: Page, slot = 0) => push(page, -60, { slot });

/**
 * Misst im Browser, wie lange jedes Ergebnis zu sehen ist. Nachsehen von außen wäre auf langsamen
 * Rechnern zu spät. Liefert die Dauer des letzten Ergebnisses, sobald es verschwunden ist.
 */
async function watchReview(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    const { dataset } = document.documentElement;
    const watch = { value: dataset.review ?? '', since: 0, lasted: 0 };
    Object.assign(window, { watch });
    new MutationObserver(() => {
      const value = dataset.review ?? '';
      if (value === watch.value) return;
      if (watch.value) watch.lasted = performance.now() - watch.since;
      Object.assign(watch, { value, since: performance.now() });
    }).observe(document.documentElement, { attributeFilter: ['data-review'] });
  });
  return async () => {
    await expectState(page, 'review', '');
    return page.evaluate(() => (window as unknown as { watch: { lasted: number } }).watch.lasted);
  };
}

test('startet per Tippen ohne Teig, und Zutaten fliegen', async ({ page }) => {
  await openGame(page);
  await tap(page, [190, 300]);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'dough', '');
  await expectState(page, 'oven', '');
  await expectState(page, 'toppings', '0');
  await expectState(page, 'flying', /^\d+:\w+:/);
});

test('startet per Leertaste ohne Teig', async ({ page }) => {
  await start(page);
  await expectState(page, 'dough', '');
  await expectState(page, 'oven', '');
  await expectState(page, 'toppings', '0');
});

test.describe('Slicen', () => {
  test('ein Wisch lässt die Zutat erst auf fertigem Boden landen', async ({ page }, info) => {
    await startOrder(page);
    // Die Tomaten fliegen hier senkrecht: Ein Zug über die ganze Höhe trifft sie auch auf langsamen Rechnern.
    const swipe = async () => {
      const [x] = await waitForFlying(page);
      await drag(page, [x, 130], [x, 560]);
    };
    await swipe();
    await expectState(page, 'toppings', '0');
    await makeDough(page);
    await swipe();
    await expectState(page, 'toppings', /^[1-9]$/);
    await page.screenshot({ path: info.outputPath('wisch.png') });
    await page.waitForTimeout(500);
    await page.screenshot({ path: info.outputPath('belegt.png') });
  });

  test('ein Wisch darf direkt über der Schaufel beginnen', async ({ page }) => {
    await startOrder(page);
    await makeDough(page);
    await slice(page, [undefined]);
    await expect(async () => {
      const [x, y] = await waitForFlying(page);
      await strokeAtOnce(page, [
        [
          [330, 600],
          [x, y + 40],
          [x, y - 60],
        ],
      ]);
      await expectState(page, 'toppings', /^[2-9]$/, 500);
    }).toPass({ timeout: 15_000 });
    await expectState(page, 'oven', '');
  });

  test('doppelt angetippt landet die Zutat des ersten Tipps, einmal genügt nicht', async ({
    page,
  }) => {
    await startOrder(page);
    await makeDough(page);
    const box = (await page.locator('canvas').boundingBox())!;
    // Tippt im Browser, weil die Zutat zwischen zwei Aufrufen von außen zu weit fliegt.
    const tapFlying = (pauses: number[], slip = 0) =>
      page.evaluate(
        async ([pauses, slip, box]) => {
          const find = () =>
            (document.documentElement.dataset.flying ?? '')
              .split(' ')
              .map((entry) => entry.split(':').map(Number))
              .find(([, , , y]) => y! > 220 && y! < 480);
          while (!find()) await new Promise((resolve) => requestAnimationFrame(resolve));
          const [id, , x, y] = find()!;
          const point = {
            clientX: box.x + (x! / 390) * box.width,
            clientY: box.y + (y! / 844) * box.height,
            pointerId: 99,
            isPrimary: true,
          };
          for (const pause of pauses) {
            await new Promise((resolve) => setTimeout(resolve, pause));
            window.dispatchEvent(new PointerEvent('pointerdown', { ...point, buttons: 1 }));
            const moved = { ...point, clientX: point.clientX + (slip / 390) * box.width };
            window.dispatchEvent(new PointerEvent('pointermove', { ...moved, buttons: 1 }));
            window.dispatchEvent(new PointerEvent('pointerup', { ...moved, buttons: 0 }));
          }
          await new Promise((resolve) => setTimeout(resolve, 100));
          const { flying, toppings } = document.documentElement.dataset;
          return { stillFlying: flying!.split(' ').some((e) => e.startsWith(`${id}:`)), toppings };
        },
        [pauses, slip, box] as const,
      );
    expect(await tapFlying([0])).toEqual({ stillFlying: true, toppings: '0' });
    await page.waitForTimeout(500);
    // Auch nicht, wenn der Finger beim Tippen etwas verrutscht.
    expect(await tapFlying([0], 8)).toEqual({ stillFlying: true, toppings: '0' });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 500])).toMatchObject({ toppings: '0' });
    await page.waitForTimeout(500);
    expect(await tapFlying([0, 150], 8)).toEqual({ stillFlying: false, toppings: '1' });
  });

  test('ein ruhender Finger trifft nichts', async ({ page }) => {
    await startOrder(page);
    await makeDough(page);
    const [x] = await waitForFlying(page);
    // Alle Tomaten fliegen hier auf derselben Bahn, der Finger liegt mitten darin.
    const [clientX, clientY] = await at(page, [x, 420]);
    await page.mouse.move(clientX, clientY);
    await page.mouse.down();
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(250);
      await page.mouse.move(clientX + (i % 2), clientY);
    }
    await expectState(page, 'toppings', '0');
    await page.mouse.up();
    await expectState(page, 'toppings', '0');
  });

  test('wischt weiter, wenn ein Loslassen verloren ging', async ({ page }) => {
    await start(page);
    await makeDough(page);
    const [clientX, clientY] = await at(page, [60, 200]);
    await page.evaluate(
      ([clientX, clientY]) =>
        window.dispatchEvent(
          new PointerEvent('pointerdown', {
            clientX,
            clientY,
            pointerId: 5,
            buttons: 1,
            isPrimary: true,
          }),
        ),
      [clientX, clientY] as const,
    );
    await slice(page, [undefined]);
  });

  test('mit der 9. Zutat ist die Pizza überladen, derselbe Kunde wartet', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page);
    await makeDough(page);
    await slice(page, Array<Kind>(8).fill('tomato'));
    await expectState(page, 'lost', '');
    await sliceNext(page, 'tomato');
    await expectState(page, 'lost', 'overloaded');
    await expectState(page, 'dough', '');
    await page.screenshot({ path: info.outputPath('ueberladen.png') });
    await expectState(page, 'lost', '');
    await expectState(page, 'order', 'tomato:0/2 cheese:0/1');
    await expectState(page, 'wish', 'done');
    await makeDough(page);
    await slice(page, ['tomato']);
  });

  test('Schimmel verdirbt nur eine Pizza mit Sauce', async ({ page }, info) => {
    test.slow();
    await startOrder(page, { moldAfter: 13 });
    await sliceNext(page, 'mold');
    await page.waitForTimeout(100);
    await expectState(page, 'lost', '');
    await makeDough(page);
    await slice(page, ['tomato']);
    await sliceNext(page, 'mold');
    await expectState(page, 'lost', 'spoiled');
    await page.waitForTimeout(150);
    await page.screenshot({ path: info.outputPath('verdorben.png') });
    await expectState(page, 'lost', '');
    await expectState(page, 'dough', '');
    await expectState(page, 'order', 'tomato:0/2 cheese:0/1');
  });

  test('ein Flug dauert auch bei 30 Bildern pro Sekunde 2 bis 3 Sekunden', async ({ page }) => {
    await page.addInitScript(() => {
      // Wie ein iPhone im Stromsparmodus: höchstens 30 Bilder pro Sekunde.
      const request = window.requestAnimationFrame.bind(window);
      const times = { played: 0, gone: 0 };
      Object.assign(window, { times });
      let last = 0;
      window.requestAnimationFrame = (callback) => {
        const wait = (now: number): number => {
          if (now - last < 32) return request(wait);
          const { dataset } = document.documentElement;
          // Spielzeit statt Uhrzeit: Bilder über 50 ms kürzt das Spiel, und auf überlasteten Rechnern gibt es sie.
          if (dataset.scene === 'play') times.played += Math.min(50, now - last);
          last = now;
          callback(now);
          if (dataset.flying && !/(^| )0:/.test(dataset.flying)) times.gone ||= times.played;
          return 0;
        };
        return request(wait);
      };
    });
    await start(page);
    const read = () =>
      page.evaluate(() => (window as unknown as { times: { gone: number } }).times.gone);
    await expect.poll(read, { timeout: 15_000 }).toBeGreaterThan(0);
    expect(await read()).toBeGreaterThan(1900);
    expect(await read()).toBeLessThan(3150);
  });
});

test.describe('Ofen', () => {
  const TAP: Point[] = [slotAt(0)];

  test('die Schaufel und die Leertaste bringen nur eine belegte Pizza hinein', async ({
    page,
    hasTouch,
  }) => {
    await start(page);
    await useShovel(page);
    await makeDough(page);
    await useShovel(page);
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await expectState(page, 'dough', '3');
    await slice(page, [undefined]);
    await doubleTap(page, SHOVEL, hasTouch);
    await expectState(page, 'oven', '0:raw');
    await expectState(page, 'dough', '');
    await expectState(page, 'toppings', '0');
    await makeDough(page);
    await slice(page, [undefined]);
    await page.keyboard.press('Space');
    await expectState(page, 'oven', /^0:\w+ 1:raw$/);
  });

  test('die Schaufel holt die Pizza, sobald sie sie berührt', async ({ page }, info) => {
    await start(page);
    await makeDough(page);
    await slice(page, [undefined]);
    // Ein Tipp oder ein Zug, der die Pizza nicht erreicht, genügt nicht.
    await tap(page, SHOVEL);
    await drag(page, SHOVEL, [336, 740]);
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await page.mouse.move(...(await at(page, SHOVEL)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, [280, 730])), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await page.screenshot({ path: info.outputPath('schaufel.png') });
    await page.mouse.move(...(await at(page, [200, 765])));
    await expectState(page, 'oven', '0:raw');
    await page.mouse.up();
  });

  test('die belegte Pizza kommt per Doppeltipp hinein, der Teig ohne Belag nicht', async ({
    page,
    hasTouch,
  }) => {
    await start(page);
    await makeDough(page);
    await doubleTap(page, ROLL_AREA, hasTouch);
    await page.waitForTimeout(100);
    await expectState(page, 'oven', '');
    await slice(page, [undefined]);
    await strokeAtOnce(page, [[ROLL_AREA]]);
    await page.waitForTimeout(500);
    await expectState(page, 'oven', '');
    await doubleTap(page, ROLL_AREA, hasTouch);
    await expectState(page, 'oven', '0:raw');
  });

  test('Backleisten stehen nur über belegten Plätzen und leuchten beim Wunsch', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page, { wish: 'half' });
    await expectState(page, 'bars', '');
    await bakeOne(page);
    await expectState(page, 'bars', /^0:half:1?\d$/);
    await bakeOne(page, 1);
    await expectState(page, 'bars', /^0:half:\d+!? 1:half:1?\d$/);
    await expectState(page, 'bars', /^0:half:[23]\d! /);
    await page.screenshot({ path: info.outputPath('leisten.png') });
    await serve(page);
    await expectState(page, 'bars', /^1:half:\d+!?$/);
    await expectState(page, 'bars', '1:half:100', 25_000);
  });

  test('roh nach oben geschoben ist die Pizza gescheitert', async ({ page }) => {
    await start(page);
    await bakeOne(page);
    await serve(page);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'oven', '');
  });

  test('doppelt angetippt ist sie halbfertig verkauft', async ({ page, hasTouch }) => {
    await start(page);
    await bakeOne(page);
    await expectState(page, 'oven', '0:half');
    await doubleTap(page, slotAt(0), hasTouch);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'oven', '');
  });

  test('zu kurz oder falsch geschoben und einzeln getippt backt sie weiter', async ({ page }) => {
    await start(page);
    await bakeOne(page);
    const [x, y] = slotAt(0);
    const short: Point[] = [
      [x, y],
      [x, y - 25],
    ];
    for (const move of [
      () => push(page, -25),
      () => push(page, 100),
      () => push(page, 0, { dx: 150 }),
      () => strokeAtOnce(page, [TAP]),
      () => page.waitForTimeout(500),
      () => strokeAtOnce(page, [TAP]),
      // Zwei schnelle Schubser sind kein Doppeltipp, auch wenn der Finger zurückkehrt.
      () => page.waitForTimeout(500),
      () => strokeAtOnce(page, [short, short, [...short, ...TAP], [...short, ...TAP]]),
    ]) {
      await move();
      // Die Backstufe bleibt offen: Auf langsamen Rechnern vergeht hier mehr Zeit.
      await expectState(page, 'oven', /^0:/);
      await expectState(page, 'result', '');
    }
  });

  test('Tipps auf zwei verschiedene Pizzen ändern nichts', async ({ page }) => {
    await start(page);
    await bakeOne(page);
    await bakeOne(page, 1);
    await strokeAtOnce(page, [TAP, [slotAt(1)], TAP]);
    await page.waitForTimeout(200);
    await expectState(page, 'oven', /^0:\w+ 1:\w+$/);
    await expectState(page, 'result', '');
  });

  test('Schieben im Ofen trifft keine Zutat und lässt den Teig in Ruhe', async ({ page }) => {
    await startOrder(page);
    await makeDough(page);
    await slice(page, ['tomato']);
    await useShovel(page);
    await expectState(page, 'oven', '0:raw');
    await makeDough(page);
    const [x, y] = await waitForFlying(page);
    await strokeAtOnce(page, [[slotAt(0), [x, y + 40], [x, y - 60]]]);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'toppings', '0');
    await expectState(page, 'sauce', 'true');
  });

  for (const { wish, before, after } of [
    { wish: 'half', before: 'raw', after: 'done' },
    { wish: 'done', before: 'half', after: 'browned' },
    { wish: 'browned', before: 'done', after: 'burnt' },
  ] as const) {
    test(`der Pfeil richtet sich nach dem Wunsch: ${wish}`, async ({ page }, info) => {
      test.slow();
      await startOrder(page, { wish });
      await bakeOne(page);
      await expectState(page, 'wishes', `0:${wish}`);
      await expectState(page, 'oven', `0:${before}`);
      await expectState(page, 'arrows', '');
      await expectState(page, 'oven', `0:${wish}`);
      await expectState(page, 'arrows', '0');
      await page.screenshot({ path: info.outputPath('pfeil.png') });
      await expectState(page, 'oven', `0:${after}`);
      await expectState(page, 'arrows', '');
      if (after !== 'burnt') return;
      await serve(page);
      await expectState(page, 'result', 'failed:burnt');
    });
  }
});

test.describe('Bestellung', () => {
  test('alles richtig: Zettel zählt mit, der Nächste bestellt, Ergebnis ist perfekt', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page, { kinds: ['tomato', 'cheese', 'tomato', 'cheese', 'tomato'] });
    await makeDough(page);
    await slice(page, ['tomato']);
    await expectState(page, 'order', 'tomato:1/2 cheese:0/1');
    await slice(page, ['cheese', 'tomato']);
    await expectState(page, 'order', 'tomato:2/2 cheese:1/1');
    await page.screenshot({ path: info.outputPath('zettel.png') });
    await useShovel(page);
    await expectState(page, 'wishes', '0:done');
    await expectState(page, 'order', /:0\/\d \w+:0\/\d/);
    await expectState(page, 'arrows', '0');
    const shownFor = await watchReview(page);
    await serve(page);
    await expectState(page, 'result', 'sold:done');
    await expectState(page, 'review', 'perfect');
    await page.screenshot({ path: info.outputPath('perfekt.png') });
    await expectState(
      page,
      'sounds',
      // Eine Zutat landet manchmal erst nach dem nächsten Schnitt.
      /^place tap1 tap2 tap3 sauce tomato( land)* cheese( land)* tomato( land)* oven ready tip$/,
    );
    // Rund 2 Sekunden sichtbar, und das Spiel läuft weiter.
    expect(await shownFor()).toBeGreaterThan(1800);
    await makeDough(page);
  });

  test('Fehler und andere Backstufe: verkauft, und das Ergebnis nennt sie', async ({
    page,
  }, info) => {
    test.slow();
    const kinds: Kind[] = ['cheese', 'tomato', 'cheese', 'bacon', 'cheese'];
    await startOrder(page, { kinds });
    await makeDough(page);
    await slice(page, ['tomato', 'cheese', 'bacon', 'cheese']);
    await expectState(page, 'order', 'tomato:1/2 cheese:2/1 bacon:1/0');
    await useShovel(page);
    await expectState(page, 'oven', '0:half');
    await serve(page);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'review', 'missing:tomato:1 extra:cheese:1 wrong:bacon:1 stage');
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath('ergebnis.png') });
  });

  test('von drei Pizzen geht die zweite zuerst, die vierte bleibt samt Zettel liegen', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page);
    for (let slot = 0; slot < 3; slot++) await bakeOne(page, slot);
    await expectState(page, 'wishes', '0:done 1:half 2:half');
    await makeDough(page);
    await slice(page, ['tomato']);
    await useShovel(page);
    await page.waitForTimeout(100);
    await expectState(page, 'toppings', '1');
    await expectState(page, 'order', 'tomato:1/1 mushroom:0/1');
    await page.screenshot({ path: info.outputPath('voll.png') });
    await serve(page, 1);
    await expectState(page, 'wishes', '0:done 2:half');
    await expectState(page, 'review', /^missing:mushroom:1/);
    // Das nächste Ergebnis ersetzt das erste sofort und bleibt selbst 2 Sekunden stehen.
    const shownFor = await watchReview(page);
    await serve(page, 0);
    await expectState(page, 'review', /^missing:tomato:1 missing:cheese:1/);
    await page.screenshot({ path: info.outputPath('ersetzt.png') });
    expect(await shownFor()).toBeGreaterThan(1800);
    await useShovel(page);
    await expectState(page, 'wishes', '2:half 0:half');
  });
});

test.describe('Geld', () => {
  /** Gibt das Geld für Zutaten aus, bis weniger als 2 € übrig sind, und wirft dabei jede Pizza roh hinaus. */
  async function goBroke(page: Page): Promise<void> {
    for (const count of [8, 7]) {
      await makeDough(page);
      await slice(page, Array<Kind>(count).fill('tomato'));
      if (count === 7) await expectState(page, 'over', '');
      await useShovel(page);
      await expectState(page, 'oven', '0:raw');
      await serve(page);
      await expectState(page, 'result', 'failed:raw');
    }
  }

  test('Boden und Zutaten kosten, ein perfekter Verkauf bringt Preis und Trinkgeld', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page, { kinds: ['tomato', 'cheese', 'tomato', 'cheese', 'tomato'] });
    await expectState(page, 'money', '20');
    await sliceNext(page);
    await page.waitForTimeout(100);
    await expectState(page, 'money', '20');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'change', /^−2\s€$/);
    await expectState(page, 'money', '18');
    await strokeAtOnce(page, [...THREE_TAPS, [CAN, ROLL_AREA]]);
    await slice(page, ['tomato', 'cheese', 'tomato']);
    await expectState(page, 'money', '15');
    await expectState(page, 'change', '');
    await useShovel(page);
    await expectState(page, 'arrows', '0');
    await serve(page);
    await expectState(page, 'income', '10+3');
    await expectState(page, 'change', /^\+13\s€$/);
    await expectState(page, 'money', '28');
    await page.waitForTimeout(400);
    await page.screenshot({ path: info.outputPath('verkauft.png') });
  });

  test('ohne Geld ist das Spiel vorbei und beginnt erst nach einer Sekunde neu', async ({
    page,
    hasTouch,
  }, info) => {
    test.slow();
    await recordTracks(page);
    await startOrder(page);
    // Tippt sofort beim Spielende und merkt sich, ob das Spiel danach noch vorbei ist.
    await page.evaluate(() => {
      new MutationObserver((_, observer) => {
        const { dataset } = document.documentElement;
        if (!dataset.over) return;
        observer.disconnect();
        const press = () =>
          window.dispatchEvent(new PointerEvent('pointerdown', { isPrimary: true, buttons: 1 }));
        press();
        setTimeout(press, 400);
        setTimeout(() => (dataset.early = dataset.over ? 'ignored' : 'restarted'), 700);
      }).observe(document.documentElement, { attributeFilter: ['data-over'] });
    });
    await goBroke(page);
    await expectState(page, 'money', '1');
    await expectState(page, 'over', 'sold:0');
    await expectState(page, 'flying', '');
    await expectState(page, 'early', 'ignored');
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath('vorbei.png') });
    await expectState(page, 'sounds', /^(?!.*over.*over).* over$/);
    await expectState(page, 'track', 'silent');
    if (await hasAudio(page)) {
      const [track, ...others] = await readTracks(page);
      expect(others).toEqual([]);
      // Der Regler bleibt mit dem Ende der Schleife stehen, unhörbar knapp über 0.
      expect(track!.volume).toBeLessThan(0.002);
    }
    // Die Schalter ändern nur den Ton und beginnen kein Spiel.
    for (const [name, y] of [
      ['sound', 555],
      ['music', 619],
    ] as const) {
      for (const state of ['off', 'on']) {
        if (hasTouch) await page.touchscreen.tap(...(await at(page, [195, y])));
        else await tap(page, [195, y]);
        await expectState(page, name, state);
        await expectState(page, 'over', 'sold:0');
        await expectState(page, 'track', 'silent');
      }
    }
    if (await hasAudio(page)) expect(await readTracks(page)).toHaveLength(1);
    if (hasTouch) await page.touchscreen.tap(...(await at(page, [190, 300])));
    else await page.keyboard.press('Space');
    await expectState(page, 'over', '');
    await expectState(page, 'track', 'playing');
    if (await hasAudio(page)) {
      // Ein neues Spiel beginnt mit dem Anfang des Stücks.
      const tracks = await readTracks(page);
      expect(tracks).toHaveLength(2);
      expect(tracks[1]!.offset).toBe(0.5);
    }
    await expectState(page, 'money', '20');
    await expectState(page, 'oven', '');
    await expectState(page, 'result', '');
    await expectState(page, 'order', /^\w+:0\/\d \w+:0\/\d/);
    await makeDough(page);
    await slice(page, [undefined]);
    await expectState(page, 'money', '17');
  });

  test('mit zu wenig Geld kehrt der Ballen in die Box zurück', async ({ page, hasTouch }, info) => {
    test.slow();
    await startOrder(page);
    await makeDough(page);
    await slice(page, Array<Kind>(8).fill('tomato'));
    await useShovel(page);
    await makeDough(page);
    await slice(page, Array<Kind>(7).fill('tomato'));
    await useShovel(page);
    await expectState(page, 'money', '1');
    await expectState(page, 'oven', /^0:\w+ 1:\w+$/);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'alarm', 'true');
    await page.screenshot({ path: info.outputPath('zu-wenig.png') });
    await expectState(page, 'alarm', 'false');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await expectState(page, 'alarm', 'true');
    await expectState(page, 'dough', '');
    await expectState(page, 'money', '1');
    await expectState(page, 'over', '');
  });
});

test.describe('Arbeitsfläche', () => {
  test('Teigballen landet nur im leeren Ausrollbereich', async ({ page }, info) => {
    await start(page);
    await drag(page, DOUGH_BOX, [200, 500]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, [330, 740]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '0');
    await page.screenshot({ path: info.outputPath('ballen.png') });
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '2');
  });

  test('Ballen und Sauce kommen auch per Doppeltipp, ein Tipp genügt nicht', async ({
    page,
    hasTouch,
  }) => {
    await start(page);
    await strokeAtOnce(page, [[DOUGH_BOX]]);
    await page.waitForTimeout(500);
    await expectState(page, 'dough', '');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await expectState(page, 'dough', '0');
    await expectState(page, 'money', '18');
    await doubleTap(page, CAN, hasTouch);
    await page.waitForTimeout(500);
    await strokeAtOnce(page, THREE_TAPS);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'false');
    await strokeAtOnce(page, [[CAN]]);
    await page.waitForTimeout(500);
    await expectState(page, 'sauce', 'false');
    await doubleTap(page, CAN, hasTouch);
    await expectState(page, 'sauce', 'true');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await page.waitForTimeout(100);
    await expectState(page, 'dough', '3');
    await expectState(page, 'money', '18');
  });

  test('erst vollständig ausgerollt nimmt der Teig Sauce an', async ({ page }, info) => {
    await start(page);
    await drag(page, CAN, ROLL_AREA);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await page.screenshot({ path: info.outputPath('halb.png') });
    await drag(page, CAN, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '3');

    // Kurz vor dem Teig passiert nichts, beim Berühren ist die Sauce da, noch vor dem Loslassen.
    // Erst muss die Kelle vom letzten Zug wieder in der Dose sein.
    await page.waitForTimeout(300);
    await page.mouse.move(...(await at(page, CAN)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, [120, 772])), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'sauce', 'false');
    await page.mouse.move(...(await at(page, [140, 772])));
    await expectState(page, 'sauce', 'true');
    await page.screenshot({ path: info.outputPath('kelle.png') });
    await page.mouse.up();

    // Der fertige Boden bleibt liegen, auch wenn man daran zieht.
    await drag(page, ROLL_AREA, [148, 400]);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'true');
  });

  test('ein zweiter Finger wischt, während der erste die Kelle hält', async ({ page }) => {
    await startOrder(page);
    await makeDough(page);
    const send = async (type: string, point: Point, pointerId: number, isPrimary: boolean) => {
      const [clientX, clientY] = await at(page, point);
      await page.evaluate(
        ([type, clientX, clientY, pointerId, isPrimary]) =>
          window.dispatchEvent(
            new PointerEvent(type, { clientX, clientY, pointerId, isPrimary, buttons: 1 }),
          ),
        [type, clientX, clientY, pointerId, isPrimary] as const,
      );
    };
    await send('pointerdown', CAN, 5, true);
    await expect(async () => {
      const [x, y] = await waitForFlying(page);
      await send('pointerdown', [x, y - 90], 6, false);
      await send('pointermove', [x, y + 90], 6, false);
      await send('pointerup', [x, y + 90], 6, false);
      expect(await page.locator('html').getAttribute('data-toppings')).not.toBe('0');
    }).toPass({ timeout: 15_000 });
  });

  test('bleibt sichtbar, wenn der Browser die Grafik verwirft', async ({ page }) => {
    await start(page);
    const [x, y] = await at(page, [14, 712]);
    const surface = () =>
      page.screenshot({ clip: { x: x + 4, y: y + 14, width: 40, height: 60 }, scale: 'css' });
    await page.waitForTimeout(200);
    const before = await surface();
    await page.evaluate(async () => {
      const canvas = document.querySelector('canvas')!;
      const gl = (canvas.getContext('webgl2') ??
        canvas.getContext('webgl')) as WebGLRenderingContext;
      const context = gl.getExtension('WEBGL_lose_context')!;
      context.loseContext();
      await new Promise((resolve) => setTimeout(resolve, 300));
      context.restoreContext();
    });
    await expect.poll(async () => (await surface()).equals(before)).toBe(true);
  });
});
