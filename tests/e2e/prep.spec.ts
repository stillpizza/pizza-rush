import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  BAKE,
  BOWL,
  DONE,
  doubleTap,
  DOUGH_BOX,
  drag,
  expectState,
  goTo,
  makeDough,
  MORE,
  POT,
  readState,
  ROLL_AREA,
  skip,
  SLOTS,
  start,
  strokeAtOnce,
  tap,
  THREE_TAPS,
  times,
  TWO_TOMATOES_ONE_CHEESE as order,
  type Point,
} from './game';

/** Nimmt eine Bestellung an und geht zum Zubereiten. */
async function startPrep(page: Page): Promise<void> {
  await start(page, { order });
  await accept(page);
  await goTo(page, 'prep');
}

/** Dasselbe mit einem fertigen Boden, die Schalen stehen schon da. */
async function startToppings(page: Page): Promise<void> {
  await startPrep(page);
  await makeDough(page);
  await expectState(page, 'step', 'toppings');
}

/** Ein Finger von mehreren. */
async function finger(page: Page, type: string, point: Point, pointerId: number, isPrimary = true) {
  const [clientX, clientY] = await at(page, point);
  await page.evaluate(
    ([type, clientX, clientY, pointerId, isPrimary]) =>
      window.dispatchEvent(
        new PointerEvent(type, { clientX, clientY, pointerId, isPrimary, buttons: 1 }),
      ),
    [type, clientX, clientY, pointerId, isPrimary] as const,
  );
}

test.describe('Zwei Schritte', () => {
  test('erst Teig und Sauce, danach fährt die Theke von selbst zu den Schalen', async ({
    page,
    hasTouch,
  }, info) => {
    await startPrep(page);
    await expectState(page, 'step', 'dough');
    await expectState(page, 'dough', '');
    await expectState(page, 'bake', 'off: In den Ofen');
    await expectState(page, 'more', 'light');
    await page.waitForTimeout(300);
    await expectState(page, 'flying', '');
    await page.screenshot({ path: info.outputPath('teig.png') });
    await strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA], ...THREE_TAPS]);
    await expectState(page, 'dough', '3');
    // Ohne Sauce bleibt sie stehen.
    await page.waitForTimeout(1000);
    await expectState(page, 'step', 'dough');
    await doubleTap(page, POT, hasTouch);
    await expectState(page, 'step', 'toppings', 2000);
    await expectState(page, 'choice', 'mushroom tomato cheese bacon');
    await expectState(page, 'signs', '3 3 3 3');
    await expectState(page, 'bake', 'off: In den Ofen');
    await page.waitForTimeout(100);
    await page.screenshot({ path: info.outputPath('schalen.png') });

    // Im Ofen verschwindet die Pizza, und es geht wieder mit Teig los.
    await addToppings(page, ['tomato']);
    await tap(page, BAKE);
    await expectState(page, 'step', 'dough', 2000);
  });

  test('wer die Kelle noch hält, hält auch die Theke auf', async ({ page }) => {
    await startPrep(page);
    await strokeAtOnce(page, [[DOUGH_BOX, ROLL_AREA], ...THREE_TAPS]);
    await page.mouse.move(...(await at(page, POT)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, ROLL_AREA)), { steps: 3 });
    await expectState(page, 'sauce', 'true');
    await page.waitForTimeout(2000);
    await expectState(page, 'step', 'dough');
    await page.mouse.up();
    await expectState(page, 'step', 'toppings', 2000);
  });

  test('beim Schneiden und an anderen Stationen bleibt die Auswahl dieselbe', async ({ page }) => {
    await startToppings(page);
    const choice = await readState(page, 'choice');
    await tap(page, MORE);
    await expectState(page, 'cutting', 'true');
    await tap(page, DONE);
    await expectState(page, 'cutting', 'false');
    await expectState(page, 'step', 'toppings', 100);
    await goTo(page, 'oven');
    await goTo(page, 'prep');
    await expectState(page, 'step', 'toppings', 100);
    await expectState(page, 'choice', choice);
  });
});

test.describe('Belegen', () => {
  test('eine Zutat kommt durch Ziehen oder Doppeltippen auf die Pizza', async ({
    page,
    hasTouch,
  }, info) => {
    await startToppings(page);
    await drag(page, BOWL.tomato, [250, 230]);
    await expectState(page, 'toppings', '1');
    await expectState(page, 'signs', '3 2 3 3');
    await strokeAtOnce(page, [[BOWL.cheese]]);
    await page.waitForTimeout(500);
    await expectState(page, 'toppings', '1');
    await doubleTap(page, BOWL.cheese, hasTouch);
    await expectState(page, 'toppings', '2');
    await expectState(page, 'signs', '3 2 2 3');
    await page.waitForTimeout(300);
    await page.screenshot({ path: info.outputPath('belegt.png') });
  });

  test('daneben losgelassen kehrt sie in ihre Schale zurück', async ({ page }) => {
    await startToppings(page);
    await drag(page, BOWL.tomato, [20, 100]);
    await drag(page, BOWL.tomato, [60, 370]);
    await drag(page, BOWL.tomato, BOWL.cheese);
    await page.waitForTimeout(200);
    await expectState(page, 'toppings', '0');
    await expectState(page, 'signs', '3 3 3 3');
    await expectState(page, 'hint', '');
  });

  test('mehr als 8 Portionen passen nicht drauf', async ({ page, hasTouch }, info) => {
    await startToppings(page);
    await addToppings(page, [...times('tomato', 3), ...times('cheese', 3), 'bacon', 'mushroom']);
    const tickets = '1:happy:tomato:3/2,cheese:3/1,bacon:1/0,mushroom:1/0';
    await expectState(page, 'tickets', tickets);
    await expectState(page, 'money', '10');
    await doubleTap(page, BOWL.bacon, hasTouch);
    await expectState(page, 'hint', 'Mehr passt nicht drauf');
    await page.waitForTimeout(200);
    await page.screenshot({ path: info.outputPath('voll.png') });
    await expectState(page, 'toppings', '8');
    await expectState(page, 'signs', '2 Schneiden Schneiden 2');
    await expectState(page, 'tickets', tickets);
    await expectState(page, 'money', '10');
  });

  test('eine leere Schale trägt ein Schild zum Schneiden', async ({ page }, info) => {
    await startToppings(page);
    await addToppings(page, times('cheese', 3));
    await expectState(page, 'signs', '3 3 Schneiden 3');
    // Käse liegt genug auf der Pizza, und Tomaten sind noch da.
    await expectState(page, 'more', 'light');
    await page.waitForTimeout(200);
    await page.screenshot({ path: info.outputPath('leer.png') });
  });

  test('fehlt etwas für die Bestellung, ist „Mehr Zutaten“ gelb', async ({ page }) => {
    await startToppings(page);
    await addToppings(page, times('cheese', 3));
    await expectState(page, 'more', 'light');
    // Verbrannt und weggeworfen: Der Käse ist weg, aber noch einer bestellt.
    await tap(page, BAKE);
    await expectState(page, 'oven', '0:1:raw');
    await goTo(page, 'oven');
    await skip(page, 25);
    await tap(page, SLOTS[0]!);
    await expectState(page, 'oven', '');
    await goTo(page, 'prep');
    await expectState(page, 'more', 'yellow');
  });
});

test.describe('Arbeitsfläche', () => {
  test('Teigballen landet nur im leeren Ausrollbereich', async ({ page }, info) => {
    await startPrep(page);
    await drag(page, DOUGH_BOX, [200, 45]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, [150, 440]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '0');
    await expectState(page, 'look', 'dough-0');
    await page.screenshot({ path: info.outputPath('ballen.png') });
    await tap(page, ROLL_AREA);
    await expectState(page, 'look', 'dough-1');
    await tap(page, ROLL_AREA);
    await expectState(page, 'look', 'dough-2');
    await expectState(page, 'dough', '2');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '2');
    await expectState(page, 'money', '18');
    await tap(page, ROLL_AREA);
    await expectState(page, 'look', 'raw|dough|||');
    await tap(page, ROLL_AREA);
    await expectState(page, 'dough', '3');
  });

  test('Ballen und Sauce kommen auch per Doppeltipp, ein Tipp genügt nicht', async ({
    page,
    hasTouch,
  }) => {
    // Ohne Bestellung, sonst fahren Box und Topf nach der Sauce weg.
    await start(page);
    await goTo(page, 'prep');
    await strokeAtOnce(page, [[DOUGH_BOX]]);
    await page.waitForTimeout(500);
    await expectState(page, 'dough', '');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await expectState(page, 'dough', '0');
    await expectState(page, 'money', '18');
    await doubleTap(page, POT, hasTouch);
    await page.waitForTimeout(500);
    await strokeAtOnce(page, THREE_TAPS);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'false');
    await strokeAtOnce(page, [[POT]]);
    await page.waitForTimeout(500);
    await expectState(page, 'sauce', 'false');
    await doubleTap(page, POT, hasTouch);
    await expectState(page, 'sauce', 'true');
    await doubleTap(page, DOUGH_BOX, hasTouch);
    await page.waitForTimeout(100);
    await expectState(page, 'dough', '3');
    await expectState(page, 'money', '18');
  });

  test('erst vollständig ausgerollt nimmt der Teig Sauce an', async ({ page }, info) => {
    // Ohne Bestellung, sonst fährt der Topf nach der Sauce weg.
    await start(page);
    await goTo(page, 'prep');
    await drag(page, POT, ROLL_AREA);
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await page.screenshot({ path: info.outputPath('halb.png') });
    await drag(page, POT, ROLL_AREA);
    await expectState(page, 'sauce', 'false');
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '3');

    // Kurz vor dem Teig passiert nichts, beim Berühren ist die Sauce da, noch vor dem Loslassen.
    // Erst muss die Kelle vom letzten Zug wieder im Topf sein.
    await page.waitForTimeout(300);
    await page.mouse.move(...(await at(page, POT)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, [292, 390])), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'sauce', 'false');
    await page.mouse.move(...(await at(page, [250, 280])));
    await expectState(page, 'sauce', 'true');
    await page.screenshot({ path: info.outputPath('kelle.png') });
    await page.mouse.up();

    // Der fertige Boden bleibt liegen, auch wenn man daran zieht.
    await drag(page, ROLL_AREA, [292, 424]);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'true');
  });

  test('zwei Finger belegen gleichzeitig', async ({ page }) => {
    await startToppings(page);
    await finger(page, 'pointerdown', BOWL.tomato, 5);
    await finger(page, 'pointerdown', BOWL.bacon, 6, false);
    await finger(page, 'pointermove', ROLL_AREA, 6, false);
    await finger(page, 'pointerup', ROLL_AREA, 6, false);
    await expectState(page, 'toppings', '1');
    await finger(page, 'pointermove', ROLL_AREA, 5);
    await finger(page, 'pointerup', ROLL_AREA, 5);
    await expectState(page, 'toppings', '2');
    await expectState(page, 'signs', '3 2 3 2');
  });

  test('bleibt sichtbar, wenn der Browser die Grafik verwirft', async ({ page }) => {
    await startPrep(page);
    // Die Teigballenbox: Hier bewegt sich nichts.
    const [x, y] = await at(page, [60, 390]);
    const surface = () =>
      page.screenshot({ clip: { x: x + 4, y: y + 4, width: 60, height: 60 }, scale: 'css' });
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
