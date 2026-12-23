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

const ROLL_AREA = [132, 772] as const;
const DOUGH_BOX = [322, 772] as const;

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

async function rollDough(page: Page, taps: number): Promise<void> {
  const [x, y] = await at(page, ...ROLL_AREA);
  for (let i = 0; i < taps; i++) await page.mouse.click(x, y);
}

/** Teigballen holen, ausrollen und auf die mittlere Spalte ziehen. */
async function giveBase(page: Page): Promise<void> {
  const points = [await at(page, ...DOUGH_BOX), await at(page, ...ROLL_AREA)];
  points.push(await at(page, 148, 500));
  // In einem Schritt, damit währenddessen keine Zutaten landen. Echte Klicks prüft „Arbeitsfläche“.
  await page.evaluate(([box, area, column]) => {
    const send = (type: string, [clientX, clientY]: readonly number[], buttons: number) =>
      window.dispatchEvent(
        new PointerEvent(type, { clientX, clientY, buttons, pointerId: 99, isPrimary: true }),
      );
    const drag = (from: readonly number[], to: readonly number[]) => {
      send('pointerdown', from, 1);
      send('pointermove', to, 1);
      send('pointerup', to, 0);
    };
    drag(box!, area!);
    for (let i = 0; i < 6; i++) drag(area!, area!);
    drag(area!, column!);
  }, points);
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
    let last = 0;
    window.requestAnimationFrame = (callback) => {
      const wait = (now: number): number => {
        if (now - last < 32) return request(wait);
        last = now;
        callback(now);
        return 0;
      };
      return request(wait);
    };
    const times: Record<string, number> = {};
    Object.assign(window, { times });
    new MutationObserver(() => {
      const { scene, toppings } = document.documentElement.dataset;
      if (scene === 'play') times.start ??= performance.now();
      if (toppings === '1') times.landed ??= performance.now();
    }).observe(document, { attributes: true, subtree: true });
  });
  await start(page);
  await expectState(page, 'toppings', '1');
  const times = await page.evaluate(
    () => (window as unknown as { times: { start: number; landed: number } }).times,
  );
  expect(times.landed - times.start).toBeGreaterThan(2500);
  expect(times.landed - times.start).toBeLessThan(3300);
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

  async function doubleTap(page: Page, touch: boolean): Promise<void> {
    const { x, y } = await firstSlot(page);
    if (!touch) return page.mouse.dblclick(x, y);
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
  }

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

  test('zu früh herausgeholt ist die Pizza roh und gescheitert', async ({ page, hasTouch }) => {
    await bakeOne(page);
    await doubleTap(page, hasTouch);
    await expectState(page, 'result', 'failed:raw');
    await expectState(page, 'oven', '');
  });

  test('ab halbfertig ist sie verkauft, ein einzelner Tipp ändert nichts', async ({
    page,
  }, info) => {
    await bakeOne(page);
    await giveBase(page);
    const { x, y } = await firstSlot(page);
    await page.mouse.click(x, y);
    await page.waitForTimeout(500);
    await page.mouse.click(x, y);
    await page.waitForTimeout(500);
    await expectState(page, 'oven', '0:raw');
    await expectState(page, 'base', '1.00');
    await expectState(page, 'oven', '0:half');
    await page.screenshot({ path: info.outputPath('halbfertig.png') });
    await page.mouse.dblclick(x, y);
    await expectState(page, 'result', 'sold:half');
    await expectState(page, 'oven', '');
    await page.waitForTimeout(150);
    await page.screenshot({ path: info.outputPath('verkauft.png') });
  });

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

  test('ein dritter Tipp schiebt nicht die nächste Pizza hinein', async ({ page }) => {
    await bakeOne(page);
    await giveBase(page);
    await expectState(page, 'toppings', '1');
    const { x, y } = await firstSlot(page);
    await page.mouse.click(x, y, { clickCount: 3 });
    await expectState(page, 'result', /^(failed|sold):/);
    await expectState(page, 'oven', '');
    await expectState(page, 'base', '1.00');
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

  test('halb ausgerollter Teig bleibt liegen, fertiger lässt sich hochziehen', async ({
    page,
  }, info) => {
    await startEmpty(page);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await rollDough(page, 3);
    await expectState(page, 'dough', '3');
    await page.screenshot({ path: info.outputPath('halb.png') });
    // Das Aufsetzen zählt als Tipp, das Ziehen nicht.
    await drag(page, ROLL_AREA, [148, 500]);
    await expectState(page, 'dough', '4');
    await expectState(page, 'base', '');
    await rollDough(page, 4);
    await expectState(page, 'dough', '6');
    await page.screenshot({ path: info.outputPath('fertig.png') });

    await drag(page, ROLL_AREA, [180, 760]);
    await expectState(page, 'dough', '6');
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
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await rollDough(page, 6);
    await drag(page, ROLL_AREA, [54, 500]);
    await expectState(page, 'dough', '6');
    await expectState(page, 'base', '1.00');
  });

  test('ein zweiter Finger rollt aus, während der erste die Pizza zieht', async ({ page }) => {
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
    await send('pointerdown', await at(page, 242, 400), 5, true);
    await expectBaseNear(page, 2);
    for (let i = 0; i < 3; i++) {
      await send('pointerdown', await at(page, ...ROLL_AREA), 6 + i, false);
      await send('pointerup', await at(page, ...ROLL_AREA), 6 + i, false);
    }
    await expectState(page, 'dough', '3');
    await expectBaseNear(page, 2);
    await send('pointermove', await at(page, 54, 400), 5, true);
    await expectBaseNear(page, 0);

    // Auch ein Finger, der auf der Teigballenbox liegt, hält das Ausrollen nicht auf.
    await send('pointerdown', await at(page, ...DOUGH_BOX), 20, false);
    await send('pointerdown', await at(page, ...ROLL_AREA), 21, false);
    await expectState(page, 'dough', '4');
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
