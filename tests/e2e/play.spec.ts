import { expect, test, type Page } from '@playwright/test';

/** Legt die Spalte fest (0 bis 2). Die Werte bleiben zufällig, weil Phaser daraus Schlüssel erzeugt. */
async function open(page: Page, column = 1): Promise<void> {
  await page.addInitScript((value) => {
    const random = Math.random;
    Math.random = () => (value + random()) / 3;
  }, column);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'start');
}

type Kind = 'tomato' | 'mushroom' | 'cheese' | 'bacon';

/** Drei verpasste Zutaten vorweg, damit Zeit bleibt, einen Boden zu holen. */
const MISSES = 3;

/**
 * Startet mit fester Bestellung (2 Tomaten, 1 Käse, fertig) und festen Zutaten in der mittleren
 * Spalte. Danach fällt alles links vorbei, und jeder weitere Kunde will 1 Tomate, 1 Pilz, halbfertig.
 */
async function startOrder(page: Page, kinds: readonly Kind[]): Promise<void> {
  const order = [0, 0, 0.9, 0.4, 0, 0.5];
  const spawns = kinds.flatMap((kind) => [
    ['tomato', 'mushroom', 'cheese', 'bacon'].indexOf(kind) / 4 + 0.1,
    0.5,
  ]);
  await page.addInitScript(
    (values) => {
      const random = Math.random;
      // Nur die Spielregeln rufen den Zufall losgelöst von Math auf. Phaser braucht echten Zufall.
      Math.random = function (this: unknown) {
        return this === Math ? random() : (values.shift() ?? 0);
      };
    },
    [...order, ...Array<number>(MISSES * 2).fill(0), ...spawns],
  );
  await page.goto('./');
  await expectState(page, 'scene', 'start');
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
  await expectState(page, 'order', 'tomato:0/2 cheese:0/1');
  await expectState(page, 'wish', 'done');
  await giveBase(page);
}

/** Startet das Spiel, ohne dass schon ein Boden auf den Spalten liegt. */
async function startEmpty(page: Page, column = 1): Promise<void> {
  await open(page, column);
  await page.keyboard.press('Space');
  await expectState(page, 'scene', 'play');
}

/** Startet das Spiel und legt einen Boden auf die mittlere Spalte. */
async function start(page: Page, column = 1): Promise<void> {
  await startEmpty(page, column);
  await giveBase(page);
}

/** Bildschirmposition zu einem Punkt im Spielfeld. */
async function at(page: Page, x: number, y: number): Promise<[number, number]> {
  const box = (await page.locator('canvas').boundingBox())!;
  return [box.x + (x / 390) * box.width, box.y + (y / 844) * box.height];
}

const ROLL_AREA = [190, 772] as const;
const CAN = [49, 772] as const;
const DOUGH_BOX = [336, 772] as const;

async function drag(
  page: Page,
  from: readonly [number, number],
  to: readonly [number, number],
): Promise<void> {
  await page.mouse.move(...(await at(page, ...from)));
  await page.mouse.down();
  await page.mouse.move(...(await at(page, ...to)), { steps: 3 });
  await page.mouse.up();
}

type Point = readonly [number, number];

async function rollDough(page: Page, taps: number): Promise<void> {
  const [x, y] = await at(page, ...ROLL_AREA);
  for (let i = 0; i < taps; i++) await page.mouse.click(x, y);
}

/** Mehrere Züge in einem Schritt, damit währenddessen keine Zutaten landen. Echte Züge prüft „Arbeitsfläche“. */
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

const SIX_TAPS: Point[][] = Array.from({ length: 6 }, () => [ROLL_AREA]);

/** Teigballen holen, ausrollen und mit Sauce bestreichen. */
const makeDough = (page: Page) =>
  strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA], ...SIX_TAPS, [CAN, ROLL_AREA]]);

/** Einen fertigen Boden auf die mittlere Spalte ziehen. */
async function giveBase(page: Page): Promise<void> {
  await makeDough(page);
  // Der Teig wird erst mit dem nächsten Bild sichtbar und greifbar.
  await expectState(page, 'sauce', 'true');
  await strokeAtOnce(page, [[ROLL_AREA, [148, 500]]]);
  await expectState(page, 'base', '1.00');
}

const expectState = (page: Page, name: string, value: string | RegExp, timeout = 15_000) =>
  expect(page.locator('html')).toHaveAttribute(`data-${name}`, value, { timeout });

/** Der Finger trifft wegen gerundeter Pixel nicht auf das Hundertstel genau. */
const expectBaseNear = (page: Page, position: number) =>
  expect
    .poll(async () => Number(await page.locator('html').getAttribute('data-base')))
    .toBeCloseTo(position, 1);

/** Bildschirmposition zu einer Spalte, auch zwischen zwei Spalten. */
async function columnX(page: Page, column: number): Promise<number> {
  const box = (await page.locator('canvas').boundingBox())!;
  return box.x + ((54 + column * 94) / 390) * box.width;
}

test('startet per Tippen ohne Boden und Teig', async ({ page }) => {
  await open(page);
  await page.mouse.click(await columnX(page, 1), 300);
  await expectState(page, 'scene', 'play');
  await expectState(page, 'base', '');
  await expectState(page, 'dough', '');
  await expectState(page, 'toppings', '0');
});

test('startet per Leertaste ohne Boden und Teig', async ({ page }) => {
  await startEmpty(page);
  await page.keyboard.press('ArrowRight');
  await expectState(page, 'base', '');
  await expectState(page, 'dough', '');
  await expectState(page, 'toppings', '0');
});

test('Boden folgt dem Finger auf jeder Höhe und rastet beim Loslassen ein', async ({ page }) => {
  await start(page);
  await page.mouse.move(await columnX(page, 1), 200);
  await page.mouse.down();
  await page.mouse.move(await columnX(page, 2), 200, { steps: 4 });
  await expectBaseNear(page, 2);
  await page.mouse.move(await columnX(page, 0.7), 500, { steps: 4 });
  await expectBaseNear(page, 0.7);
  await page.mouse.up();
  await expectState(page, 'base', '1.00');
  await page.mouse.move(await columnX(page, 2), 500);
  await expectState(page, 'base', '1.00');
});

test('Boden bleibt am Rand, wenn der Finger weiter zieht', async ({ page }) => {
  await start(page);
  await page.mouse.move(await columnX(page, 1), 400);
  await page.mouse.down();
  await page.mouse.move(page.viewportSize()!.width - 2, 400);
  await expectState(page, 'base', '3.00');
  await page.mouse.move(2, 400);
  await expectState(page, 'base', '0.00');
});

test('Steuerung geht weiter, wenn das Loslassen verloren geht', async ({ page }) => {
  await start(page);
  const send = (type: string, x: number, pointerId: number, buttons: number) =>
    page.evaluate(
      ([type, clientX, pointerId, buttons]) =>
        window.dispatchEvent(
          new PointerEvent(type, { clientX, clientY: 400, pointerId, buttons, isPrimary: true }),
        ),
      [type, x, pointerId, buttons] as const,
    );
  await send('pointerdown', await columnX(page, 2), 5, 1);
  await expectBaseNear(page, 2);
  // Finger 5 meldet nie ein Loslassen, danach kommt ein neuer Finger.
  await send('pointerdown', await columnX(page, 0.4), 6, 1);
  await expectBaseNear(page, 0.4);
  // Auch dessen Loslassen fehlt, die nächste Bewegung kommt ohne Druck.
  await send('pointermove', await columnX(page, 2), 6, 0);
  await expectState(page, 'base', '0.00');
});

test('Pfeiltasten bewegen um eine Spalte und nicht über den Rand', async ({ page }) => {
  await start(page);
  await page.keyboard.press('ArrowRight');
  await expectState(page, 'base', '2.00');
  await page.keyboard.press('ArrowRight');
  await expectState(page, 'base', '2.00');
  await page.keyboard.press('ArrowLeft');
  await expectState(page, 'base', '1.00');
});

test('Zutaten landen von selbst, bis die Pizza überladen ist, dann braucht es einen neuen Boden', async ({
  page,
}, info) => {
  test.slow();
  await start(page);
  await expectState(page, 'toppings', '1');
  await expectState(page, 'toppings', '3');
  await page.screenshot({ path: info.outputPath('belegt.png') });
  await expectState(page, 'overloaded', 'true');
  await page.waitForTimeout(250);
  await page.screenshot({ path: info.outputPath('ueberladen.png') });
  await expectState(page, 'overloaded', 'false');
  await expectState(page, 'toppings', '0');
  await expectState(page, 'base', '');
  await giveBase(page);
  await expectState(page, 'toppings', '1');
});

test('Zutaten brauchen auch bei 30 Bildern pro Sekunde 2,6 Sekunden', async ({ page }) => {
  await page.addInitScript(() => {
    // Wie ein iPhone im Stromsparmodus: höchstens 30 Bilder pro Sekunde.
    const request = window.requestAnimationFrame.bind(window);
    const times = { played: 0, landed: 0 };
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
        if (dataset.toppings === '1') times.landed ||= times.played;
        return 0;
      };
      return request(wait);
    };
  });
  await start(page);
  await expectState(page, 'toppings', '1');
  const landed = await page.evaluate(
    () => (window as unknown as { times: { landed: number } }).times.landed,
  );
  expect(landed).toBeGreaterThan(2500);
  expect(landed).toBeLessThan(2750);
});

test('Zutaten in einer anderen Spalte fallen vorbei', async ({ page }) => {
  await start(page, 0);
  await page.waitForTimeout(3500);
  await expectState(page, 'toppings', '0');
  await page.keyboard.press('ArrowLeft');
  await expectState(page, 'toppings', '1');
});

test.describe('Ofen', () => {
  /** Mitte des ersten Platzes im Ofen. */
  async function firstSlot(page: Page): Promise<{ x: number; y: number }> {
    const box = (await page.locator('canvas').boundingBox())!;
    return { x: await columnX(page, 3), y: box.y + (525 / 844) * box.height };
  }

  /** Die Pizza auf dem ersten Platz ziehen, gemessen in Punkten des Spielfelds. */
  const push = (page: Page, dx: number, dy = 0) => drag(page, [336, 525], [336 + dx, 525 + dy]);

  /** Ein Tipp auf den ersten Platz im Ofen, für `strokeAtOnce`. */
  const TAP: Point[] = [[336, 525]];

  /** Eine Zutat fangen und die Pizza per Pfeiltaste in den Ofen schieben. */
  async function bakeOne(page: Page): Promise<void> {
    await start(page);
    await expectState(page, 'toppings', '1');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expectState(page, 'oven', '0:raw');
  }

  test('Loslassen über dem Ofen schiebt die Pizza hinein, Darüberziehen nicht', async ({
    page,
  }) => {
    await start(page);
    await page.mouse.move(await columnX(page, 1), 400);
    await page.mouse.down();
    await expectState(page, 'toppings', '1');
    await page.mouse.move(await columnX(page, 3), 400, { steps: 4 });
    await expectBaseNear(page, 3);
    await expectState(page, 'oven', '');
    await page.mouse.move(await columnX(page, 2), 400, { steps: 4 });
    await expectState(page, 'oven', '');
    await page.mouse.move(await columnX(page, 3), 400, { steps: 4 });
    await page.mouse.up();
    await expectState(page, 'oven', '0:raw');
    await expectState(page, 'base', '');
  });

  test('ein leerer Boden rutscht aus dem Ofen zurück', async ({ page }) => {
    await start(page, 0);
    await page.mouse.click(await columnX(page, 3), 400);
    await expectState(page, 'base', '2.00');
    await expectState(page, 'oven', '');
  });

  test('roh hinausgeschoben ist die Pizza gescheitert', async ({ page }) => {
    await bakeOne(page);
    await push(page, 40);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'oven', '');
  });

  test('halbfertig hinausgeschoben ist sie verkauft', async ({ page }, info) => {
    await bakeOne(page);
    await expectState(page, 'oven', '0:half');
    await expectState(page, 'arrows', '');
    await push(page, 40);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'oven', '');
    await page.waitForTimeout(80);
    await page.screenshot({ path: info.outputPath('verkauft.png') });
  });

  test('doppelt angetippt ist die Pizza roh gescheitert und halbfertig verkauft', async ({
    page,
    hasTouch,
  }) => {
    await bakeOne(page);
    await strokeAtOnce(page, [TAP, TAP]);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'oven', '');

    await giveBase(page);
    await expectState(page, 'toppings', '1');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    const { x, y } = await firstSlot(page);
    await expectState(page, 'oven', '0:half');
    if (hasTouch) {
      await page.touchscreen.tap(x, y);
      await page.touchscreen.tap(x, y);
    } else await page.mouse.dblclick(x, y);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'oven', '');
  });

  test('zu kurz oder falsch geschoben und einzeln getippt backt sie weiter', async ({ page }) => {
    await bakeOne(page);
    await giveBase(page);
    // Neben den fallenden Zutaten, damit die Pizza nicht überladen wird.
    await page.keyboard.press('ArrowLeft');
    const short: Point[] = [
      [336, 525],
      [356, 525],
    ];
    for (const move of [
      () => push(page, 20),
      () => push(page, -120),
      () => push(page, 0, -150),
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
      await expectState(page, 'base', '0.00');
    }
    await expectState(page, 'oven', /^0:(done|browned|burnt)$/);
  });

  test('Tipps auf zwei verschiedene Pizzen ändern nichts', async ({ page }) => {
    await bakeOne(page);
    await giveBase(page);
    await expectState(page, 'toppings', '1');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expectState(page, 'oven', /^0:\w+ 1:\w+$/);
    await strokeAtOnce(page, [TAP, [[336, 375]], TAP]);
    await page.waitForTimeout(200);
    await expectState(page, 'oven', /^0:\w+ 1:\w+$/);
    await expectState(page, 'result', '');
  });

  test('ein dritter Tipp schiebt nicht die nächste Pizza hinein', async ({ page }) => {
    await bakeOne(page);
    await giveBase(page);
    await expectState(page, 'toppings', '1');
    await strokeAtOnce(page, [TAP, TAP, TAP]);
    await expectState(page, 'result', /^(failed|sold):/);
    await expectState(page, 'oven', '');
    await expectState(page, 'base', '1.00');
  });

  test('der Pfeil ist nur bei der gewünschten Backstufe „Fertig“ zu sehen', async ({
    page,
  }, info) => {
    test.slow();
    await bakeOne(page);
    await expectState(page, 'wishes', '0:done');
    await expectState(page, 'arrows', '');
    await expectState(page, 'oven', '0:done');
    await expectState(page, 'arrows', '0');
    await page.screenshot({ path: info.outputPath('pfeil.png') });
    await expectState(page, 'oven', '0:browned');
    await expectState(page, 'arrows', '');
    await expectState(page, 'oven', '0:burnt');
    await expectState(page, 'arrows', '');
    await push(page, 40);
    await expectState(page, 'result', 'failed:burnt');
  });

  for (const { column, wish, before, after } of [
    { column: 0, wish: 'half', before: 'raw', after: 'done' },
    { column: 2, wish: 'browned', before: 'done', after: 'burnt' },
  ]) {
    test(`der Pfeil richtet sich nach dem Wunsch: ${wish}`, async ({ page }) => {
      test.slow();
      await start(page, column);
      await expectState(page, 'wish', wish);
      await page.keyboard.press(column === 0 ? 'ArrowLeft' : 'ArrowRight');
      await expectState(page, 'toppings', '1');
      for (let i = column; i < 3; i++) await page.keyboard.press('ArrowRight');
      await expectState(page, 'wishes', `0:${wish}`);
      await expectState(page, 'oven', `0:${before}`);
      await expectState(page, 'arrows', '');
      await expectState(page, 'oven', `0:${wish}`);
      await expectState(page, 'arrows', '0');
      await expectState(page, 'oven', `0:${after}`);
      await expectState(page, 'arrows', '');
    });
  }

  test('ein Tipp auf die Pizza beendet ein Ziehen, dessen Loslassen verloren ging', async ({
    page,
  }) => {
    await bakeOne(page);
    await giveBase(page);
    const send = (type: string, x: number, y: number, pointerId: number, isPrimary: boolean) =>
      page.evaluate(
        ([type, clientX, clientY, pointerId, isPrimary]) =>
          window.dispatchEvent(
            new PointerEvent(type, { clientX, clientY, pointerId, isPrimary, buttons: 1 }),
          ),
        [type, x, y, pointerId, isPrimary] as const,
      );
    await send('pointerdown', await columnX(page, 1.4), 400, 5, true);
    await expectBaseNear(page, 1.4);
    const { x, y } = await firstSlot(page);
    await send('pointerdown', x, y, 6, true);
    await expectState(page, 'base', '1.00');
    // Ein zweiter Finger zieht, während der erste auf der Pizza liegt.
    await send('pointerdown', await columnX(page, 0.4), 400, 7, false);
    await expectBaseNear(page, 0.4);
  });
});

test.describe('Bestellung', () => {
  const intoOven = async (page: Page) => {
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
  };
  const serve = (page: Page, slot = 0) =>
    drag(page, [336, 525 - slot * 150], [376, 525 - slot * 150]);

  test('alles richtig: Zettel zählt mit, der Nächste bestellt, Ergebnis ist perfekt', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page, ['tomato', 'cheese', 'tomato']);
    await expectState(page, 'order', 'tomato:1/2 cheese:0/1');
    await expectState(page, 'order', 'tomato:2/2 cheese:1/1');
    await page.screenshot({ path: info.outputPath('zettel.png') });
    await intoOven(page);
    await expectState(page, 'wishes', '0:done');
    await expectState(page, 'order', 'tomato:0/1 mushroom:0/1');
    await expectState(page, 'wish', 'half');
    await expectState(page, 'arrows', '0');
    await serve(page);
    await expectState(page, 'result', 'sold:done');
    await expectState(page, 'review', 'perfect');
    await page.screenshot({ path: info.outputPath('perfekt.png') });
    // Rund 2 Sekunden sichtbar, und das Spiel läuft weiter.
    await page.waitForTimeout(1200);
    await expectState(page, 'review', 'perfect');
    await expectState(page, 'review', '');
    await giveBase(page);
  });

  test('Fehler und andere Backstufe: verkauft, und das Ergebnis nennt sie', async ({
    page,
  }, info) => {
    test.slow();
    await startOrder(page, ['tomato', 'cheese', 'bacon', 'cheese']);
    await expectState(page, 'order', 'tomato:1/2 cheese:2/1 bacon:1/0');
    await page.screenshot({ path: info.outputPath('fehler.png') });
    await intoOven(page);
    await expectState(page, 'oven', '0:half');
    await serve(page);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'review', 'missing:tomato:1 extra:cheese:1 wrong:bacon:1 stage');
    await page.screenshot({ path: info.outputPath('ergebnis.png') });
  });

  test('roh ist sie gescheitert, auch wenn alle Zutaten stimmen', async ({ page }) => {
    await startOrder(page, ['tomato', 'cheese', 'tomato']);
    await expectState(page, 'order', 'tomato:2/2 cheese:1/1');
    await intoOven(page);
    await serve(page);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'review', 'stage');
  });

  test('nach dem Überladen wartet derselbe Kunde', async ({ page }) => {
    test.slow();
    await startOrder(page, Array<Kind>(9).fill('bacon'));
    await expectState(page, 'overloaded', 'true');
    await expectState(page, 'overloaded', 'false');
    await expectState(page, 'order', 'tomato:0/2 cheese:0/1');
    await expectState(page, 'wish', 'done');
  });

  test('von drei Pizzen geht die zweite zuerst, die vierte behält ihren Zettel', async ({
    page,
  }, info) => {
    test.slow();
    await start(page);
    for (let slot = 0; slot < 4; slot++) {
      if (slot > 0) await giveBase(page);
      await expectState(page, 'toppings', '1');
      if (slot < 3) {
        await intoOven(page);
        await expectState(page, 'toppings', '0');
      }
    }
    await expectState(page, 'wishes', '0:done 1:done 2:done');
    await intoOven(page);
    await expectState(page, 'base', '2.00');
    await expectState(page, 'toppings', '1');
    await page.screenshot({ path: info.outputPath('voll.png') });
    await serve(page, 1);
    await expectState(page, 'wishes', '0:done 2:done');
    await expectState(page, 'review', /missing/);
  });
});

test.describe('Arbeitsfläche', () => {
  test('Teigballen landet nur im leeren Ausrollbereich', async ({ page }, info) => {
    await startEmpty(page);
    await drag(page, DOUGH_BOX, [200, 500]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, [330, 740]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '0');
    await page.screenshot({ path: info.outputPath('ballen.png') });
    await rollDough(page, 2);
    await expectState(page, 'dough', '2');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '2');
  });

  test('erst ausgerollt nimmt der Teig Sauce an, erst damit lässt er sich hochziehen', async ({
    page,
  }, info) => {
    await startEmpty(page);
    await drag(page, CAN, ROLL_AREA);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await rollDough(page, 3);
    await expectState(page, 'dough', '3');
    await page.screenshot({ path: info.outputPath('halb.png') });
    await drag(page, CAN, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    // Das Aufsetzen zählt als Tipp, das Ziehen nicht.
    await drag(page, ROLL_AREA, [148, 500]);
    await expectState(page, 'dough', '4');
    await expectState(page, 'base', '');
    await rollDough(page, 3);
    await expectState(page, 'dough', '6');
    await page.screenshot({ path: info.outputPath('ausgerollt.png') });
    await drag(page, ROLL_AREA, [148, 500]);
    await expectState(page, 'dough', '6');
    await expectState(page, 'base', '');

    // Kurz vor dem Teig passiert nichts, beim Berühren ist die Sauce da, noch vor dem Loslassen.
    await page.mouse.move(...(await at(page, ...CAN)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, 120, 772)), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'sauce', 'false');
    await page.mouse.move(...(await at(page, 140, 772)));
    await expectState(page, 'sauce', 'true');
    await page.screenshot({ path: info.outputPath('kelle.png') });
    await page.mouse.up();
    await page.waitForTimeout(250);
    await page.screenshot({ path: info.outputPath('sauce.png') });

    await drag(page, ROLL_AREA, [220, 760]);
    await expectState(page, 'dough', '6');
    await expectState(page, 'sauce', 'true');
    await expectState(page, 'base', '');

    await page.mouse.move(...(await at(page, ...ROLL_AREA)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, 54, 500)), { steps: 4 });
    await expectBaseNear(page, 0);
    await expectState(page, 'dough', '');
    // Ohne Absetzen geht es weiter, auch über der Arbeitsfläche.
    await page.mouse.move(...(await at(page, 242, 780)), { steps: 4 });
    await expectBaseNear(page, 2);
    await page.mouse.up();
    await expectState(page, 'base', '2.00');
  });

  test('ein zweiter Boden kehrt zurück, solange eine Pizza auf den Spalten liegt', async ({
    page,
  }) => {
    await start(page);
    await makeDough(page);
    await expectState(page, 'sauce', 'true');
    await drag(page, ROLL_AREA, [54, 500]);
    await expectState(page, 'dough', '6');
    await expectState(page, 'sauce', 'true');
    await expectState(page, 'base', '1.00');
  });

  test('ein zweiter Finger bereitet Teig zu, während der erste die Pizza zieht', async ({
    page,
  }) => {
    await start(page);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    const send = (type: string, point: [number, number], pointerId: number, isPrimary: boolean) =>
      page.evaluate(
        ([type, [clientX, clientY], pointerId, isPrimary]) =>
          window.dispatchEvent(
            new PointerEvent(type, { clientX, clientY, pointerId, isPrimary, buttons: 1 }),
          ),
        [type, point, pointerId, isPrimary] as const,
      );
    const second = async (pointerId: number, points: readonly Point[]) => {
      await send('pointerdown', await at(page, ...points[0]!), pointerId, false);
      for (const point of points) {
        await send('pointermove', await at(page, ...point), pointerId, false);
      }
      await send('pointerup', await at(page, ...points.at(-1)!), pointerId, false);
    };
    await send('pointerdown', await at(page, 242, 400), 5, true);
    await expectBaseNear(page, 2);
    // Auch ein Finger, der auf der Teigballenbox liegt, hält das Ausrollen nicht auf.
    await send('pointerdown', await at(page, ...DOUGH_BOX), 20, false);
    for (let i = 0; i < 6; i++) await second(6 + i, [ROLL_AREA]);
    await expectState(page, 'dough', '6');
    // Ein schneller Zug von der Dose quer über den Teig hinweg genügt.
    await second(12, [CAN, [270, 772]]);
    await expectState(page, 'sauce', 'true');
    await expectBaseNear(page, 2);
    await send('pointermove', await at(page, 54, 400), 5, true);
    await expectBaseNear(page, 0);
  });

  test('bleibt sichtbar, wenn der Browser die Grafik verwirft', async ({ page }) => {
    await startEmpty(page);
    const [x, y] = await at(page, 14, 712);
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
