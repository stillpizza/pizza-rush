import { expect, test, type Page } from '@playwright/test';
import {
  accept,
  addToppings,
  at,
  BAKE,
  BOWL,
  doubleTap,
  DOUGH_BOX,
  drag,
  expectState,
  goTo,
  makeDough,
  POT,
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

/** Startet das Spiel und geht gleich zum Zubereiten. */
async function startPrep(page: Page, setup = {}): Promise<void> {
  await start(page, setup);
  await goTo(page, 'prep');
}

test('ohne Teig und mit vier Schalen beginnt das Zubereiten, nichts fliegt', async ({
  page,
}, info) => {
  await startPrep(page);
  await expectState(page, 'dough', '');
  await expectState(page, 'toppings', '0');
  await expectState(page, 'signs', '4 4 4 4');
  await page.waitForTimeout(300);
  await expectState(page, 'flying', '');
  await page.screenshot({ path: info.outputPath('zubereiten.png') });
});

test.describe('Belegen', () => {
  test('eine Zutat kommt durch Ziehen oder Doppeltippen auf die Pizza', async ({
    page,
    hasTouch,
  }, info) => {
    await startPrep(page);
    await makeDough(page);
    await drag(page, BOWL.tomato, [250, 300]);
    await expectState(page, 'toppings', '1');
    await expectState(page, 'signs', '4 3 4 4');
    await strokeAtOnce(page, [[BOWL.cheese]]);
    await page.waitForTimeout(500);
    await expectState(page, 'toppings', '1');
    await doubleTap(page, BOWL.cheese, hasTouch);
    await expectState(page, 'toppings', '2');
    await expectState(page, 'signs', '4 3 3 4');
    await page.waitForTimeout(300);
    await page.screenshot({ path: info.outputPath('belegt.png') });
  });

  test('daneben losgelassen kehrt sie in ihre Schale zurück', async ({ page }) => {
    await startPrep(page);
    await makeDough(page);
    await drag(page, BOWL.tomato, [197, 130]);
    await drag(page, BOWL.tomato, [60, 370]);
    await drag(page, BOWL.tomato, BOWL.cheese);
    await page.waitForTimeout(200);
    await expectState(page, 'toppings', '0');
    await expectState(page, 'signs', '4 4 4 4');
    await expectState(page, 'hint', '');
  });

  test('ohne fertigen Boden steht da, was zuerst kommt', async ({ page, hasTouch }) => {
    await startPrep(page);
    await doubleTap(page, BOWL.tomato, hasTouch);
    await expectState(page, 'hint', 'Erst der Teig');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await drag(page, BOWL.tomato, ROLL_AREA);
    await expectState(page, 'hint', 'Erst ausrollen');
    await strokeAtOnce(page, THREE_TAPS);
    await expectState(page, 'dough', '3');
    await doubleTap(page, BOWL.tomato, hasTouch);
    await expectState(page, 'hint', 'Erst die Sauce');
    await expectState(page, 'toppings', '0');
    await expectState(page, 'signs', '4 4 4 4');
    await expectState(page, 'hint', '');
  });

  test('mehr als 8 Portionen passen nicht drauf', async ({ page, hasTouch }, info) => {
    await startPrep(page, { order });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, [...times('tomato', 3), ...times('cheese', 3), 'bacon', 'mushroom']);
    const tickets = '1:happy:tomato:3/2,cheese:3/1,bacon:1/0,mushroom:1/0';
    await expectState(page, 'tickets', tickets);
    await expectState(page, 'money', '10');
    await doubleTap(page, BOWL.bacon, hasTouch);
    await expectState(page, 'hint', 'Mehr passt nicht drauf');
    await page.waitForTimeout(200);
    await page.screenshot({ path: info.outputPath('voll.png') });
    await expectState(page, 'toppings', '8');
    await expectState(page, 'signs', '3 1 1 3');
    await expectState(page, 'tickets', tickets);
    await expectState(page, 'money', '10');
  });

  test('eine leere Schale trägt ein Schild zum Schneiden', async ({ page }, info) => {
    await startPrep(page, { order });
    await accept(page);
    await goTo(page, 'prep');
    await makeDough(page);
    await addToppings(page, times('cheese', 4));
    await expectState(page, 'signs', '4 4 Schneiden 4');
    // Käse liegt genug auf der Pizza, und Tomaten sind noch da.
    await expectState(page, 'more', 'light');
    await page.waitForTimeout(200);
    await page.screenshot({ path: info.outputPath('leer.png') });
  });

  test('fehlt etwas für die Bestellung, ist „Mehr Zutaten“ gelb', async ({ page }) => {
    await startPrep(page, { order });
    await makeDough(page);
    await addToppings(page, times('cheese', 4));
    await accept(page);
    await goTo(page, 'prep');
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
    await drag(page, DOUGH_BOX, [200, 130]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, [330, 160]);
    await expectState(page, 'dough', '');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '0');
    await page.screenshot({ path: info.outputPath('ballen.png') });
    await tap(page, ROLL_AREA, 2);
    await expectState(page, 'dough', '2');
    await drag(page, DOUGH_BOX, ROLL_AREA);
    await expectState(page, 'dough', '2');
    await expectState(page, 'money', '18');
  });

  test('Ballen und Sauce kommen auch per Doppeltipp, ein Tipp genügt nicht', async ({
    page,
    hasTouch,
  }) => {
    await startPrep(page);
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
    await startPrep(page);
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
    await page.mouse.move(...(await at(page, [70, 200])), { steps: 2 });
    await page.waitForTimeout(100);
    await expectState(page, 'sauce', 'false');
    await page.mouse.move(...(await at(page, [140, 240])));
    await expectState(page, 'sauce', 'true');
    await page.screenshot({ path: info.outputPath('kelle.png') });
    await page.mouse.up();

    // Der fertige Boden bleibt liegen, auch wenn man daran zieht.
    await drag(page, ROLL_AREA, [148, 130]);
    await expectState(page, 'dough', '3');
    await expectState(page, 'sauce', 'true');
  });

  test('ein zweiter Finger belegt, während der erste die Kelle hält', async ({ page }) => {
    await startPrep(page);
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
    await send('pointerdown', POT, 5, true);
    await send('pointerdown', BOWL.bacon, 6, false);
    await send('pointermove', ROLL_AREA, 6, false);
    await send('pointerup', ROLL_AREA, 6, false);
    await expectState(page, 'toppings', '1');
  });

  test('bleibt sichtbar, wenn der Browser die Grafik verwirft', async ({ page }) => {
    await startPrep(page);
    // Der Topf links: Hier bewegt sich nichts.
    const [x, y] = await at(page, [20, 100]);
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
